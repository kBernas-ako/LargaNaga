import { SavedTrip, SupportTicket, TripRecord, UserProfile } from '../types';

const KEYS = {
  USER: 'larganaga_user_v1',
  ACCOUNTS: 'larganaga_accounts_v1',
  SAVED_TRIPS: 'larganaga_saved_trips_v1',
  TRIP_HISTORY: 'larganaga_trip_history_v1',
  TICKETS: 'larganaga_tickets_v1',
  GMAPS_KEY: 'larganaga_gmaps_key_v1',
};

export interface StoredAccount {
  profile: UserProfile;
  password: string;
}

export const DEFAULT_USER: UserProfile = {
  id: 'demo-user',
  firstName: 'Jepoy',
  lastName: 'Dizon',
  email: 'Jayjo@jawjaw.com',
  phone: '09123456789',
  address: 'San Felipe, Naga City',
  dateOfBirth: '2008-06-07',
  age: 18,
  gender: 'Male',
  passengerType: 'Student',
  idVerified: true,
  isGuest: false,
  notificationsEnabled: true,
  rideAlerts: true,
  fareAlerts: true,
  language: 'en',
};

export const GUEST_USER: UserProfile = {
  id: 'guest',
  firstName: 'Guest',
  lastName: 'Commuter',
  email: '',
  phone: '',
  address: 'Centro, Naga City',
  dateOfBirth: '',
  age: 22,
  gender: 'Prefer not to say',
  passengerType: 'Regular',
  idVerified: false,
  isGuest: true,
  notificationsEnabled: true,
  rideAlerts: true,
  fareAlerts: false,
  language: 'en',
};

export function loadUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.USER);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveUser(user: UserProfile | null): void {
  if (!user) {
    localStorage.removeItem(KEYS.USER);
    return;
  }
  localStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(KEYS.ACCOUNTS);
    const list: StoredAccount[] = raw ? JSON.parse(raw) : [];
    if (!list.some((a) => a.profile.email.toLowerCase() === DEFAULT_USER.email.toLowerCase())) {
      list.push({ profile: DEFAULT_USER, password: 'jayjay123' });
    }
    return list;
  } catch {
    return [{ profile: DEFAULT_USER, password: 'jayjay123' }];
  }
}

export function saveAccount(account: StoredAccount): void {
  const accounts = loadAccounts();
  const idx = accounts.findIndex(
    (a) => a.profile.email.toLowerCase() === account.profile.email.toLowerCase()
  );
  if (idx >= 0) {
    accounts[idx] = account;
  } else {
    accounts.push(account);
  }
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
}

export function loadSavedTrips(): SavedTrip[] {
  try {
    const raw = localStorage.getItem(KEYS.SAVED_TRIPS);
    return raw ? (JSON.parse(raw) as SavedTrip[]) : [];
  } catch {
    return [];
  }
}

export function saveSavedTrips(trips: SavedTrip[]): void {
  localStorage.setItem(KEYS.SAVED_TRIPS, JSON.stringify(trips));
}

export function loadTripHistory(): TripRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.TRIP_HISTORY);
    return raw ? (JSON.parse(raw) as TripRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveTripHistory(records: TripRecord[]): void {
  localStorage.setItem(KEYS.TRIP_HISTORY, JSON.stringify(records));
}

export function loadTickets(): SupportTicket[] {
  try {
    const raw = localStorage.getItem(KEYS.TICKETS);
    return raw ? (JSON.parse(raw) as SupportTicket[]) : [];
  } catch {
    return [];
  }
}

export function saveTickets(tickets: SupportTicket[]): void {
  localStorage.setItem(KEYS.TICKETS, JSON.stringify(tickets));
}

export function getGoogleMapsApiKey(): string {
  const envKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  try {
    return localStorage.getItem(KEYS.GMAPS_KEY)?.trim() || '';
  } catch {
    return '';
  }
}

export function setGoogleMapsApiKey(key: string): void {
  if (!key.trim()) {
    localStorage.removeItem(KEYS.GMAPS_KEY);
  } else {
    localStorage.setItem(KEYS.GMAPS_KEY, key.trim());
  }
}
