export type PassengerType = 'Regular' | 'Student' | 'Senior' | 'PWD';

export type LanguageCode = 'en' | 'fil' | 'bik';

export type TransportModeId = 'jeepney' | 'ejeep' | 'tricycle' | 'etrike' | 'walk';

export type AppScreen =
  | 'welcome'
  | 'login'
  | 'signup'
  | 'planner'
  | 'passenger'
  | 'routes'
  | 'active_ride'
  | 'arrival'
  | 'rate'
  | 'thank_you'
  | 'profile'
  | 'edit_profile'
  | 'saved'
  | 'history'
  | 'notifications'
  | 'language'
  | 'support'
  | 'contact'
  | 'privacy';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface NagaPlace {
  id: string;
  name: string;
  shortName: string;
  barangay: string;
  category: 'mall' | 'school' | 'church' | 'hospital' | 'civic' | 'transport' | 'landmark' | 'custom';
  lat: number;
  lng: number;
  corridors: string[];
}

export interface RouteOption {
  id: string;
  mode: TransportModeId;
  name: string;
  corridorName: string;
  description: string;
  durationMin: number;
  distanceKm: number;
  regularFare: number;
  discountedFare: number;
  appliedFare: number;
  passengerType: PassengerType;
  badge?: 'Fastest' | 'Cheapest' | 'Eco' | 'Aircon';
  instructions: string[];
  path: LatLng[];
  stops: string[];
  image: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  age: number;
  gender: 'Male' | 'Female' | 'Prefer not to say';
  passengerType: PassengerType;
  idVerified: boolean;
  idImageName?: string;
  isGuest: boolean;
  notificationsEnabled: boolean;
  rideAlerts: boolean;
  fareAlerts: boolean;
  language: LanguageCode;
}

export interface SavedTrip {
  id: string;
  from: NagaPlace;
  to: NagaPlace;
  preferredMode?: TransportModeId;
  createdAt: string;
}

export interface TripRecord {
  id: string;
  fromName: string;
  toName: string;
  modeName: string;
  corridorName: string;
  distanceKm: number;
  durationMin: number;
  farePaid: number;
  passengerType: PassengerType;
  completedAt: string;
  rating?: number;
  feedback?: string;
  tags?: string[];
}

export interface SupportTicket {
  id: string;
  category: string;
  description: string;
  dateReported: string;
  photoName?: string;
  status: 'Submitted' | 'Under Review';
}
