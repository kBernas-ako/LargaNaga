import { LatLng, NagaPlace } from '../types';

/**
 * Strict geographical boundaries for Naga City, Camarines Sur, Philippines.
 * Any map panning, geolocation pin, or search outside this box is blocked/clamped.
 */
export const NAGA_CITY_CENTER: LatLng = {
  lat: 13.624,
  lng: 123.192,
};

export const NAGA_CITY_BOUNDS = {
  south: 13.592,
  west: 123.158,
  north: 13.668,
  east: 123.275,
};

/**
 * Approximate city polygon of Naga City urban/suburban area for visual geofence overlay.
 */
export const NAGA_CITY_POLYGON: LatLng[] = [
  { lat: 13.665, lng: 123.175 },
  { lat: 13.666, lng: 123.240 },
  { lat: 13.655, lng: 123.272 },
  { lat: 13.625, lng: 123.270 },
  { lat: 13.600, lng: 123.245 },
  { lat: 13.594, lng: 123.198 },
  { lat: 13.598, lng: 123.164 },
  { lat: 13.635, lng: 123.162 },
];

export function isWithinNagaCity(lat: number, lng: number): boolean {
  return (
    lat >= NAGA_CITY_BOUNDS.south &&
    lat <= NAGA_CITY_BOUNDS.north &&
    lng >= NAGA_CITY_BOUNDS.west &&
    lng <= NAGA_CITY_BOUNDS.east
  );
}

export function clampToNagaCity(lat: number, lng: number): LatLng {
  return {
    lat: Math.min(NAGA_CITY_BOUNDS.north, Math.max(NAGA_CITY_BOUNDS.south, lat)),
    lng: Math.min(NAGA_CITY_BOUNDS.east, Math.max(NAGA_CITY_BOUNDS.west, lng)),
  };
}

export const NAGA_PLACES: NagaPlace[] = [
  {
    id: 'plaza-rizal',
    name: 'Plaza Rizal, Centro',
    shortName: 'Plaza Rizal',
    barangay: 'Dinaga / Centro',
    category: 'landmark',
    lat: 13.624,
    lng: 123.1852,
    corridors: ['Centro Loop', 'Magsaysay–Centro', 'Concepcion–Centro', 'San Felipe–Centro'],
  },
  {
    id: 'sm-city-naga',
    name: 'SM City Naga',
    shortName: 'SM City Naga',
    barangay: 'Triangulo (CBD II)',
    category: 'mall',
    lat: 13.6226,
    lng: 123.1918,
    corridors: ['Diversion–Panganiban–Centro', 'Magsaysay–Centro', 'Triangulo CBD'],
  },
  {
    id: 'robinsons-naga',
    name: 'Robinsons Place Naga',
    shortName: 'Robinsons Naga',
    barangay: 'Triangulo',
    category: 'mall',
    lat: 13.6194,
    lng: 123.2043,
    corridors: ['Diversion–Panganiban–Centro', 'Concepcion–Del Rosario'],
  },
  {
    id: 'lcc-naga',
    name: 'LCC Mall Naga',
    shortName: 'LCC Mall Naga',
    barangay: 'Sabang / Centro',
    category: 'mall',
    lat: 13.6231,
    lng: 123.1866,
    corridors: ['Centro Loop', 'Mabolo–Centro', 'Sabang–Centro'],
  },
  {
    id: 'ncf',
    name: 'Naga College Foundation, Inc. (NCF)',
    shortName: 'NCF',
    barangay: 'Liboton / Peñafrancia',
    category: 'school',
    lat: 13.6254,
    lng: 123.182,
    corridors: ['Magsaysay–Centro', 'Bagumbayan–Centro'],
  },
  {
    id: 'adnu',
    name: 'Ateneo de Naga University (AdNU)',
    shortName: 'Ateneo de Naga',
    barangay: 'Bagumbayan Sur',
    category: 'school',
    lat: 13.6295,
    lng: 123.1857,
    corridors: ['Bagumbayan–Centro', 'San Felipe–Centro'],
  },
  {
    id: 'unc',
    name: 'University of Nueva Caceres (UNC)',
    shortName: 'UNC',
    barangay: 'Sta. Cruz',
    category: 'school',
    lat: 13.6246,
    lng: 123.1812,
    corridors: ['Centro Loop', 'Calauag–Centro'],
  },
  {
    id: 'naga-cathedral',
    name: 'Naga Metropolitan Cathedral',
    shortName: 'Naga Cathedral',
    barangay: 'Sta. Cruz',
    category: 'church',
    lat: 13.6258,
    lng: 123.1868,
    corridors: ['Centro Loop', 'San Felipe–Centro', 'Peñafrancia–Centro'],
  },
  {
    id: 'basilica-penafrancia',
    name: 'Basilica Minore of Our Lady of Peñafrancia',
    shortName: 'Peñafrancia Basilica',
    barangay: 'Balatas',
    category: 'church',
    lat: 13.6348,
    lng: 123.1972,
    corridors: ['Magsaysay–Centro', 'Balatas–Centro'],
  },
  {
    id: 'bicol-central-station',
    name: 'Bicol Central Station',
    shortName: 'Central Station',
    barangay: 'Triangulo (CBD II)',
    category: 'transport',
    lat: 13.6214,
    lng: 123.1904,
    corridors: ['Diversion–Panganiban–Centro', 'Triangulo CBD'],
  },
  {
    id: 'bicol-medical-center',
    name: 'Bicol Medical Center (BMC)',
    shortName: 'Bicol Medical Center',
    barangay: 'Concepcion Pequeña',
    category: 'hospital',
    lat: 13.6238,
    lng: 123.1984,
    corridors: ['Diversion–Panganiban–Centro', 'Concepcion–Del Rosario'],
  },
  {
    id: 'naga-city-hall',
    name: 'Naga City Hall (People’s Hall)',
    shortName: 'Naga City Hall',
    barangay: 'Concepcion Pequeña',
    category: 'civic',
    lat: 13.6277,
    lng: 123.1912,
    corridors: ['Magsaysay–Centro', 'Concepcion–Centro'],
  },
  {
    id: 'jesse-robredo-coliseum',
    name: 'Jesse M. Robredo Coliseum',
    shortName: 'Robredo Coliseum',
    barangay: 'Triangulo (CBD II)',
    category: 'civic',
    lat: 13.6222,
    lng: 123.1945,
    corridors: ['Triangulo CBD', 'Diversion–Panganiban–Centro'],
  },
  {
    id: 'magsaysay-ave',
    name: 'Magsaysay Avenue (Dining Strip)',
    shortName: 'Magsaysay Ave',
    barangay: 'Peñafrancia / Balatas',
    category: 'landmark',
    lat: 13.6308,
    lng: 123.1932,
    corridors: ['Magsaysay–Centro', 'Balatas–Centro'],
  },
  {
    id: 'bicol-river-esplanade',
    name: 'Bicol River Esplanade',
    shortName: 'River Esplanade',
    barangay: 'Tabuco / Triangulo',
    category: 'landmark',
    lat: 13.6215,
    lng: 123.184,
    corridors: ['Centro Loop', 'Mabolo–Centro'],
  },
  {
    id: 'san-felipe',
    name: 'Barangay San Felipe Centro',
    shortName: 'San Felipe',
    barangay: 'San Felipe',
    category: 'landmark',
    lat: 13.6386,
    lng: 123.2015,
    corridors: ['San Felipe–Centro', 'Peñafrancia–Centro'],
  },
  {
    id: 'del-rosario',
    name: 'Del Rosario Highway Junction',
    shortName: 'Del Rosario',
    barangay: 'Del Rosario',
    category: 'landmark',
    lat: 13.6152,
    lng: 123.2268,
    corridors: ['Concepcion–Del Rosario', 'Diversion–Panganiban–Centro'],
  },
  {
    id: 'sogo-naga',
    name: 'Hotel Sogo Naga (Panganiban)',
    shortName: 'Sogo Naga',
    barangay: 'Dinaga / Triangulo',
    category: 'landmark',
    lat: 13.6242,
    lng: 123.1948,
    corridors: ['Diversion–Panganiban–Centro', 'Magsaysay–Centro'],
  },
];
