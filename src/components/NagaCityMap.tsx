import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  KeyRound,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  ShieldCheck,
} from 'lucide-react';
import {
  isWithinNagaCity,
  NAGA_CITY_BOUNDS,
  NAGA_CITY_CENTER,
  NAGA_CITY_POLYGON,
  NAGA_PLACES,
} from '../data/nagaCity';
import { LatLng, NagaPlace, RouteOption } from '../types';

declare global {
  interface Window {
    google?: any;
  }
}

interface NagaCityMapProps {
  fromPlace: NagaPlace | null;
  toPlace: NagaPlace | null;
  selectedRoute: RouteOption | null;
  pinMode: 'from' | 'to' | null;
  vehiclePosition: LatLng | null;
  googleMapsApiKey: string;
  onPinSelect: (mode: 'from' | 'to', latlng: LatLng) => void;
  onPlaceClick: (place: NagaPlace) => void;
  onCancelPinMode: () => void;
  onOpenApiKeyModal: () => void;
  onOutOfBoundsAttempt: () => void;
  nagaOnlyLabel: string;
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleMapsScript(apiKey: string): Promise<void> {
  if (window.google?.maps) return Promise.resolve();
  if (googleScriptPromise) return googleScriptPromise;
  googleScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      googleScriptPromise = null;
      reject(new Error('Failed to load Google Maps JavaScript API'));
    };
    document.head.appendChild(script);
  });
  return googleScriptPromise;
}

export const NagaCityMap: React.FC<NagaCityMapProps> = ({
  fromPlace,
  toPlace,
  selectedRoute,
  pinMode,
  vehiclePosition,
  googleMapsApiKey,
  onPinSelect,
  onPlaceClick,
  onCancelPinMode,
  onOpenApiKeyModal,
  onOutOfBoundsAttempt,
  nagaOnlyLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const googleMapRef = useRef<any>(null);
  const googleOverlaysRef = useRef<any[]>([]);
  const [useGoogleEngine, setUseGoogleEngine] = useState<boolean>(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Keep latest callbacks in refs so map event listeners never go stale
  const pinModeRef = useRef(pinMode);
  pinModeRef.current = pinMode;
  const onPinSelectRef = useRef(onPinSelect);
  onPinSelectRef.current = onPinSelect;
  const onOutOfBoundsRef = useRef(onOutOfBoundsAttempt);
  onOutOfBoundsRef.current = onOutOfBoundsAttempt;
  const onPlaceClickRef = useRef(onPlaceClick);
  onPlaceClickRef.current = onPlaceClick;

  // Attempt Google Maps JS API if key is provided, else Leaflet locked to Naga City
  useEffect(() => {
    let cancelled = false;
    if (!googleMapsApiKey) {
      setUseGoogleEngine(false);
      setGoogleError(null);
      return;
    }

    loadGoogleMapsScript(googleMapsApiKey)
      .then(() => {
        if (!cancelled && window.google?.maps) {
          setUseGoogleEngine(true);
          setGoogleError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUseGoogleEngine(false);
          setGoogleError('Google Maps API unavailable; using built-in Naga City map.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [googleMapsApiKey]);

  // Initialize Leaflet Map (strictly bounded to Naga City)
  useEffect(() => {
    if (useGoogleEngine || !containerRef.current) return;

    // Clean up any Google Map instance
    googleMapRef.current = null;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const bounds = L.latLngBounds(
      [NAGA_CITY_BOUNDS.south, NAGA_CITY_BOUNDS.west],
      [NAGA_CITY_BOUNDS.north, NAGA_CITY_BOUNDS.east]
    );

    const map = L.map(containerRef.current, {
      center: [NAGA_CITY_CENTER.lat, NAGA_CITY_CENTER.lng],
      zoom: 14,
      minZoom: 13,
      maxZoom: 19,
      maxBounds: bounds,
      maxBoundsViscosity: 1.0,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO • Naga City Geofence',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    // Mask everything outside Naga City polygon so only Naga City is highlighted
    const worldRing: [number, number][] = [
      [85, -180],
      [85, 180],
      [-85, 180],
      [-85, -180],
    ];
    const nagaHole: [number, number][] = NAGA_CITY_POLYGON.map((pt) => [pt.lat, pt.lng]);

    L.polygon([worldRing, nagaHole], {
      stroke: true,
      color: '#176b4d',
      weight: 2.5,
      dashArray: '6 6',
      fillColor: '#0d4935',
      fillOpacity: 0.16,
      interactive: false,
    }).addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);
    overlayLayerRef.current = overlayGroup;
    leafletMapRef.current = map;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!pinModeRef.current) return;
      const { lat, lng } = e.latlng;
      if (!isWithinNagaCity(lat, lng)) {
        onOutOfBoundsRef.current();
        return;
      }
      onPinSelectRef.current(pinModeRef.current, { lat, lng });
    });

    return () => {
      map.remove();
      leafletMapRef.current = null;
      overlayLayerRef.current = null;
    };
  }, [useGoogleEngine]);

  // Initialize Official Google Maps JS API (strictly restricted to Naga City bounds)
  useEffect(() => {
    if (!useGoogleEngine || !containerRef.current || !window.google?.maps) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const gmaps = window.google.maps;
    const map = new gmaps.Map(containerRef.current, {
      center: NAGA_CITY_CENTER,
      zoom: 14,
      minZoom: 13,
      maxZoom: 19,
      restriction: {
        latLngBounds: NAGA_CITY_BOUNDS,
        strictBounds: true,
      },
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: [
        {
          featureType: 'poi.business',
          stylers: [{ visibility: 'simplified' }],
        },
      ],
    });

    // Naga City boundary outline
    new gmaps.Polygon({
      paths: NAGA_CITY_POLYGON,
      strokeColor: '#176b4d',
      strokeOpacity: 0.85,
      strokeWeight: 2.5,
      fillColor: '#16a471',
      fillOpacity: 0.05,
      clickable: false,
      map,
    });

    map.addListener('click', (e: any) => {
      if (!pinModeRef.current || !e.latLng) return;
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      if (!isWithinNagaCity(lat, lng)) {
        onOutOfBoundsRef.current();
        return;
      }
      onPinSelectRef.current(pinModeRef.current, { lat, lng });
    });

    googleMapRef.current = map;

    return () => {
      googleOverlaysRef.current.forEach((o) => o.setMap?.(null));
      googleOverlaysRef.current = [];
      googleMapRef.current = null;
    };
  }, [useGoogleEngine]);

  // Sync markers, landmarks, route polyline, and animated vehicle on Leaflet
  useEffect(() => {
    if (useGoogleEngine || !leafletMapRef.current || !overlayLayerRef.current) return;
    const map = leafletMapRef.current;
    const layer = overlayLayerRef.current;
    layer.clearLayers();

    // Subtle clickable Naga City landmarks
    NAGA_PLACES.forEach((place) => {
      const isSelected = place.id === fromPlace?.id || place.id === toPlace?.id;
      if (isSelected) return;

      const marker = L.circleMarker([place.lat, place.lng], {
        radius: 6,
        color: '#176b4d',
        weight: 2,
        fillColor: '#ffffff',
        fillOpacity: 0.95,
      }).addTo(layer);

      marker.bindTooltip(place.shortName, {
        direction: 'top',
        offset: [0, -6],
        opacity: 0.92,
      });

      marker.on('click', () => {
        onPlaceClickRef.current(place);
      });
    });

    if (selectedRoute && selectedRoute.path.length > 1) {
      const latlngs = selectedRoute.path.map((p) => [p.lat, p.lng] as [number, number]);
      L.polyline(latlngs, {
        color: '#0d4935',
        weight: 7,
        opacity: 0.25,
      }).addTo(layer);

      const line = L.polyline(latlngs, {
        color: selectedRoute.mode === 'walk' ? '#657069' : '#16a471',
        weight: 4.5,
        dashArray: selectedRoute.mode === 'walk' ? '6 8' : undefined,
      }).addTo(layer);

      map.fitBounds(line.getBounds().pad(0.28), { maxZoom: 16 });
    } else if (fromPlace && toPlace) {
      const bounds = L.latLngBounds(
        [fromPlace.lat, fromPlace.lng],
        [toPlace.lat, toPlace.lng]
      );
      map.fitBounds(bounds.pad(0.32), { maxZoom: 16 });
    }

    if (fromPlace) {
      L.marker([fromPlace.lat, fromPlace.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="naga-pin-badge naga-pin-origin"><span>●</span><span>From: ${fromPlace.shortName}</span></div>`,
          iconAnchor: [48, 16],
        }),
      }).addTo(layer);
    }

    if (toPlace) {
      L.marker([toPlace.lat, toPlace.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="naga-pin-badge naga-pin-dest"><span>📍</span><span>To: ${toPlace.shortName}</span></div>`,
          iconAnchor: [48, 16],
        }),
      }).addTo(layer);
    }

    if (vehiclePosition) {
      L.marker([vehiclePosition.lat, vehiclePosition.lng], {
        icon: L.divIcon({
          className: '',
          html: `<div class="naga-pin-badge naga-pin-vehicle"><span>🚐</span><span>In Transit</span></div>`,
          iconAnchor: [48, 16],
        }),
      }).addTo(layer);
    }
  }, [useGoogleEngine, fromPlace, toPlace, selectedRoute, vehiclePosition]);

  // Sync markers & route on Google Maps JS API
  useEffect(() => {
    if (!useGoogleEngine || !googleMapRef.current || !window.google?.maps) return;
    const gmaps = window.google.maps;
    const map = googleMapRef.current;

    googleOverlaysRef.current.forEach((o) => o.setMap?.(null));
    googleOverlaysRef.current = [];

    NAGA_PLACES.forEach((place) => {
      if (place.id === fromPlace?.id || place.id === toPlace?.id) return;
      const m = new gmaps.Marker({
        position: { lat: place.lat, lng: place.lng },
        map,
        title: place.name,
        icon: {
          path: gmaps.SymbolPath.CIRCLE,
          scale: 6,
          fillColor: '#ffffff',
          fillOpacity: 1,
          strokeColor: '#176b4d',
          strokeWeight: 2,
        },
      });
      m.addListener('click', () => onPlaceClickRef.current(place));
      googleOverlaysRef.current.push(m);
    });

    if (selectedRoute && selectedRoute.path.length > 1) {
      const poly = new gmaps.Polyline({
        path: selectedRoute.path,
        geodesic: true,
        strokeColor: selectedRoute.mode === 'walk' ? '#657069' : '#16a471',
        strokeOpacity: 0.95,
        strokeWeight: 5,
        map,
      });
      googleOverlaysRef.current.push(poly);
      const b = new gmaps.LatLngBounds();
      selectedRoute.path.forEach((pt) => b.extend(pt));
      map.fitBounds(b, 60);
    }

    if (fromPlace) {
      const m = new gmaps.Marker({
        position: { lat: fromPlace.lat, lng: fromPlace.lng },
        map,
        label: { text: 'From', color: '#ffffff', fontWeight: 'bold', fontSize: '11px' },
      });
      googleOverlaysRef.current.push(m);
    }

    if (toPlace) {
      const m = new gmaps.Marker({
        position: { lat: toPlace.lat, lng: toPlace.lng },
        map,
        label: { text: 'To', color: '#ffffff', fontWeight: 'bold', fontSize: '11px' },
      });
      googleOverlaysRef.current.push(m);
    }

    if (vehiclePosition) {
      const m = new gmaps.Marker({
        position: vehiclePosition,
        map,
        title: 'Your Ride',
      });
      googleOverlaysRef.current.push(m);
    }
  }, [useGoogleEngine, fromPlace, toPlace, selectedRoute, vehiclePosition]);

  const handleRecenter = () => {
    if (useGoogleEngine && googleMapRef.current) {
      googleMapRef.current.panTo(NAGA_CITY_CENTER);
      googleMapRef.current.setZoom(14);
    } else if (leafletMapRef.current) {
      leafletMapRef.current.setView([NAGA_CITY_CENTER.lat, NAGA_CITY_CENTER.lng], 14);
    }
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#d4eadc] bg-[#e7eee5] shadow-sm transition-all ${
        isExpanded ? 'h-[78vh]' : 'h-full min-h-[320px]'
      }`}
    >
      <div
        ref={containerRef}
        className={`h-full w-full ${pinMode ? 'cursor-crosshair' : ''}`}
      />

      {/* Top Left: Naga City Geofence Status Badge */}
      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0d4935] shadow-md backdrop-blur">
          <ShieldCheck className="h-3.5 w-3.5 text-[#16a471]" />
          <span>{nagaOnlyLabel}</span>
          <span className="rounded-full bg-[#eaf4ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#176b4d]">
            {useGoogleEngine ? 'Google Maps API' : 'Geofenced'}
          </span>
        </div>

        {googleError && (
          <div className="pointer-events-auto rounded-full bg-amber-50 px-3 py-1 text-[11px] font-medium text-amber-800 shadow">
            {googleError}
          </div>
        )}
      </div>

      {/* Top Right: Map Controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <button
          type="button"
          onClick={handleRecenter}
          title="Recenter on Naga City Centro"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#176b4d] shadow-md transition hover:bg-[#eaf4ee]"
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          title={isExpanded ? 'Restore map size' : 'Expand map'}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#176b4d] shadow-md transition hover:bg-[#eaf4ee]"
        >
          {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onOpenApiKeyModal}
          title="Configure Google Maps API Key"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#176b4d] shadow-md transition hover:bg-[#eaf4ee]"
        >
          <KeyRound className="h-4 w-4" />
        </button>
      </div>

      {/* Pin Mode Banner */}
      {pinMode && (
        <div className="absolute bottom-3 left-1/2 z-[400] flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0d4935] px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <MapPin className="h-4 w-4 text-[#cdea72]" />
          <span>
            Tap anywhere inside Naga City to set{' '}
            <strong>{pinMode === 'from' ? 'Origin (From)' : 'Destination (To)'}</strong>
          </span>
          <button
            type="button"
            onClick={onCancelPinMode}
            className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] hover:bg-white/25"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Bottom Left Legend */}
      {!pinMode && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] hidden items-center gap-2 rounded-xl bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#17211b] shadow sm:inline-flex">
          <Layers className="h-3.5 w-3.5 text-[#176b4d]" />
          <span>Click any green dot on the map to select a Naga City landmark</span>
        </div>
      )}
    </div>
  );
};
