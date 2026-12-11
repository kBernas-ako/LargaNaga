import {
  clampToNagaCity,
  isWithinNagaCity,
  NAGA_PLACES,
} from '../data/nagaCity';
import {
  LatLng,
  NagaPlace,
  PassengerType,
  RouteOption,
  TransportModeId,
} from '../types';

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function applyPassengerDiscount(
  regularFare: number,
  passengerType: PassengerType
): number {
  if (regularFare <= 0) return 0;
  if (passengerType === 'Regular') return regularFare;
  // Philippine LTFRB / Naga City 20% discount for Student, Senior Citizen, PWD
  return Math.max(1, Math.round(regularFare * 0.8));
}

function findCorridorInfo(from: NagaPlace, to: NagaPlace): {
  corridorName: string;
  viaHub?: NagaPlace;
} {
  const shared = from.corridors.filter((c) => to.corridors.includes(c));
  if (shared.length > 0) {
    return { corridorName: `${shared[0]} route` };
  }

  const midLat = (from.lat + to.lat) / 2;
  const midLng = (from.lng + to.lng) / 2;

  // Pick nearest Naga transit hub (Plaza Rizal, SM City Naga, or Bicol Medical Center)
  const hubs = NAGA_PLACES.filter((p) =>
    ['plaza-rizal', 'sm-city-naga', 'bicol-medical-center'].includes(p.id)
  );
  let bestHub = hubs[0];
  let bestScore = Number.POSITIVE_INFINITY;
  for (const hub of hubs) {
    const score = haversineDistanceKm(hub, { lat: midLat, lng: midLng });
    if (score < bestScore) {
      bestScore = score;
      bestHub = hub;
    }
  }

  return {
    corridorName: `${from.corridors[0] || 'Centro'} → ${to.corridors[0] || 'CBD II'}`,
    viaHub: bestHub,
  };
}

function buildWaypoints(
  from: LatLng,
  to: LatLng,
  mode: TransportModeId,
  viaHub?: NagaPlace
): LatLng[] {
  const points: LatLng[] = [clampToNagaCity(from.lat, from.lng)];

  if (viaHub && (mode === 'jeepney' || mode === 'ejeep')) {
    const hubLatLng = clampToNagaCity(viaHub.lat, viaHub.lng);
    points.push({
      lat: (from.lat + hubLatLng.lat) / 2 + 0.0005,
      lng: (from.lng + hubLatLng.lng) / 2,
    });
    points.push(hubLatLng);
    points.push({
      lat: (hubLatLng.lat + to.lat) / 2,
      lng: (hubLatLng.lng + to.lng) / 2 + 0.0005,
    });
  } else if (mode === 'walk') {
    points.push({
      lat: (from.lat + to.lat) / 2,
      lng: (from.lng + to.lng) / 2,
    });
  } else {
    // Slight road-grid inflection inside Naga City streets
    const mid1 = clampToNagaCity(
      from.lat + (to.lat - from.lat) * 0.35 + (mode === 'tricycle' ? 0.0004 : -0.0003),
      from.lng + (to.lng - from.lng) * 0.35
    );
    const mid2 = clampToNagaCity(
      from.lat + (to.lat - from.lat) * 0.7,
      from.lng + (to.lng - from.lng) * 0.7 + (mode === 'etrike' ? -0.0004 : 0.0003)
    );
    points.push(mid1, mid2);
  }

  points.push(clampToNagaCity(to.lat, to.lng));
  return points;
}

export function calculateNagaRoutes(
  from: NagaPlace,
  to: NagaPlace,
  passengerType: PassengerType
): RouteOption[] {
  if (!isWithinNagaCity(from.lat, from.lng) || !isWithinNagaCity(to.lat, to.lng)) {
    throw new Error('LargaNaga only supports locations within Naga City, Camarines Sur.');
  }

  const straightKm = haversineDistanceKm(from, to);
  const roadKm = Math.max(0.4, Number((straightKm * 1.28).toFixed(2)));
  const { corridorName, viaHub } = findCorridorInfo(from, to);

  const jeepReg = Math.round(13 + Math.max(0, roadKm - 4) * 1.8);
  const jeepDisc = applyPassengerDiscount(jeepReg, passengerType);

  const ejeepReg = Math.round(15 + Math.max(0, roadKm - 4) * 2.0);
  const ejeepDisc = applyPassengerDiscount(ejeepReg, passengerType);

  const trikeReg = Math.round(15 + Math.max(0, roadKm - 1.2) * 7.5);
  const trikeDisc = applyPassengerDiscount(trikeReg, passengerType);

  const etrikeReg = Math.round(15 + Math.max(0, roadKm - 1.5) * 6.0);
  const etrikeDisc = applyPassengerDiscount(etrikeReg, passengerType);

  const jeepMin = Math.max(6, Math.round((roadKm / 17) * 60 + 4));
  const ejeepMin = Math.max(6, Math.round((roadKm / 19) * 60 + 4));
  const trikeMin = Math.max(4, Math.round((roadKm / 24) * 60 + 2));
  const etrikeMin = Math.max(5, Math.round((roadKm / 20) * 60 + 2));

  const options: RouteOption[] = [
    {
      id: 'route-jeepney',
      mode: 'jeepney',
      name: 'Jeepney',
      corridorName,
      description: `${corridorName} • Traditional PUJ`,
      durationMin: jeepMin,
      distanceKm: roadKm,
      regularFare: jeepReg,
      discountedFare: applyPassengerDiscount(jeepReg, 'Student'),
      appliedFare: jeepDisc,
      passengerType,
      badge: 'Cheapest',
      instructions: viaHub
        ? [
            `Walk to nearest loading bay near ${from.shortName}`,
            `Board Jeepney (${from.corridors[0] || 'Centro'}) to ${viaHub.shortName}`,
            `Transfer to ${to.corridors[0] || 'CBD'} Jeepney toward ${to.shortName}`,
          ]
        : [
            `Wait at designated PUJ stop near ${from.shortName}`,
            `Board ${corridorName} Jeepney`,
            `Pay ₱${jeepDisc} (${passengerType} fare) and alight at ${to.shortName}`,
          ],
      path: buildWaypoints(from, to, 'jeepney', viaHub),
      stops: viaHub
        ? [from.shortName, viaHub.shortName, to.shortName]
        : [from.shortName, to.shortName],
      image: '/assets/jeepney.png',
    },
    {
      id: 'route-tricycle',
      mode: 'tricycle',
      name: 'Tricycle',
      corridorName: `Direct TODA ride to ${to.shortName}`,
      description: `Point-to-point Naga TODA • ${to.barangay}`,
      durationMin: trikeMin,
      distanceKm: Number((straightKm * 1.18).toFixed(2)),
      regularFare: trikeReg,
      discountedFare: applyPassengerDiscount(trikeReg, 'Student'),
      appliedFare: trikeDisc,
      passengerType,
      badge: 'Fastest',
      instructions: [
        `Hail a licensed Naga City TODA tricycle at ${from.shortName}`,
        `Confirm ₱${trikeDisc} fare before boarding`,
        `Direct drop-off at ${to.shortName}`,
      ],
      path: buildWaypoints(from, to, 'tricycle'),
      stops: [from.shortName, to.shortName],
      image: '/assets/tricycle.png',
    },
    {
      id: 'route-ejeep',
      mode: 'ejeep',
      name: 'E-Jeep',
      corridorName: `${corridorName} (Aircon)`,
      description: 'Modern air-conditioned electric jeepney',
      durationMin: ejeepMin,
      distanceKm: roadKm,
      regularFare: ejeepReg,
      discountedFare: applyPassengerDiscount(ejeepReg, 'Student'),
      appliedFare: ejeepDisc,
      passengerType,
      badge: 'Aircon',
      instructions: [
        `Board Modern E-Jeep at ${from.shortName} terminal/stop`,
        `Tap or pay ₱${ejeepDisc} (${passengerType} rate)`,
        `Alight directly at ${to.shortName}`,
      ],
      path: buildWaypoints(from, to, 'ejeep', viaHub),
      stops: viaHub
        ? [from.shortName, viaHub.shortName, to.shortName]
        : [from.shortName, to.shortName],
      image: '/assets/ejeep.png',
    },
    {
      id: 'route-etrike',
      mode: 'etrike',
      name: 'E-Trike',
      corridorName: `Eco-ride to ${to.shortName}`,
      description: 'Zero-emission electric Naga e-trike',
      durationMin: etrikeMin,
      distanceKm: Number((straightKm * 1.2).toFixed(2)),
      regularFare: etrikeReg,
      discountedFare: applyPassengerDiscount(etrikeReg, 'Student'),
      appliedFare: etrikeDisc,
      passengerType,
      badge: 'Eco',
      instructions: [
        `Board Naga City E-Trike near ${from.shortName}`,
        `Quiet electric ride along Naga streets`,
        `Drop-off right at ${to.shortName}`,
      ],
      path: buildWaypoints(from, to, 'etrike'),
      stops: [from.shortName, to.shortName],
      image: '/assets/etrike.jpg',
    },
  ];

  if (roadKm <= 1.8) {
    const walkMin = Math.max(4, Math.round((roadKm / 4.8) * 60));
    options.push({
      id: 'route-walk',
      mode: 'walk',
      name: 'Walking Route',
      corridorName: `Pedestrian path to ${to.shortName}`,
      description: 'Walkable distance along Naga sidewalks',
      durationMin: walkMin,
      distanceKm: Number((straightKm * 1.15).toFixed(2)),
      regularFare: 0,
      discountedFare: 0,
      appliedFare: 0,
      passengerType,
      badge: 'Eco',
      instructions: [
        `Walk from ${from.shortName} toward ${to.shortName}`,
        `Estimated ${walkMin} min healthy walk in Naga City`,
      ],
      path: buildWaypoints(from, to, 'walk'),
      stops: [from.shortName, to.shortName],
      image: '/assets/larga-naga-logo.png',
    });
  }

  return options;
}
