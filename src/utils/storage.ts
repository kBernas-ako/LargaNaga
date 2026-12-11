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

export function saveAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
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
  saveAccounts(accounts);
}

export function findAccountByIdentifier(identifier: string): StoredAccount | undefined {
  const clean = identifier.trim().toLowerCase();
  const phoneClean = identifier.trim();
  return loadAccounts().find(
    (a) =>
      a.profile.email.toLowerCase() === clean ||
      a.profile.phone.trim() === phoneClean
  );
}

export function authenticateAccount(identifier: string, password: string): StoredAccount | null {
  const account = findAccountByIdentifier(identifier);
  if (!account) return null;
  return account.password === password ? account : null;
}

export function accountEmailExists(email: string, excludeId?: string): boolean {
  const clean = email.trim().toLowerCase();
  return loadAccounts().some(
    (a) => a.profile.email.toLowerCase() === clean && a.profile.id !== excludeId
  );
}

export function updateAccountProfile(updated: UserProfile, previousEmail?: string): void {
  const accounts = loadAccounts();
  const prev = (previousEmail || updated.email).trim().toLowerCase();
  const idx = accounts.findIndex(
    (a) => a.profile.id === updated.id || a.profile.email.toLowerCase() === prev
  );
  if (idx >= 0) {
    accounts[idx] = { ...accounts[idx], profile: updated };
    // If email changed, remove any duplicate stale record for the new email with different id
    const deduped = accounts.filter(
      (a, i) => !(i !== idx && a.profile.email.toLowerCase() === updated.email.toLowerCase() && a.profile.id === updated.id)
    );
    saveAccounts(deduped);
  } else {
    accounts.push({ profile: updated, password: '' });
    saveAccounts(accounts);
  }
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
