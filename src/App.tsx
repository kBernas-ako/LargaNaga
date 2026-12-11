import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Bookmark,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  Navigation,
  PhoneCall,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Users,
} from 'lucide-react';
import { LoginView, SignupView, WelcomeView } from './components/AuthViews';
import {
  ApiKeyModal,
  DestinationPickerModal,
  LocationPermissionModal,
} from './components/Modals';
import { NagaCityMap } from './components/NagaCityMap';
import {
  ContactView,
  EditProfileView,
  LanguageView,
  NotificationsView,
  PrivacyView,
  ProfileHubView,
  SavedTripsView,
  SupportView,
  TripHistoryView,
} from './components/ProfileViews';
import { TRANSLATIONS } from './data/i18n';
import {
  isWithinNagaCity,
  NAGA_CITY_CENTER,
  NAGA_PLACES,
} from './data/nagaCity';
import {
  AppScreen,
  LatLng,
  NagaPlace,
  PassengerType,
  RouteOption,
  SavedTrip,
  SupportTicket,
  TripRecord,
  UserProfile,
} from './types';
import { calculateNagaRoutes, haversineDistanceKm } from './utils/routing';
import {
  accountEmailExists,
  getGoogleMapsApiKey,
  GUEST_USER,
  loadSavedTrips,
  loadTickets,
  loadTripHistory,
  loadUser,
  saveSavedTrips,
  saveTickets,
  saveTripHistory,
  saveUser,
  setGoogleMapsApiKey,
  updateAccountProfile,
} from './utils/storage';

const PASSENGER_CARDS: {
  id: PassengerType;
  label: string;
  badge: string;
}[] = [
  { id: 'Regular', label: 'Regular', badge: 'Standard Fare' },
  { id: 'Student', label: 'Student', badge: '20% Discount' },
  { id: 'Senior', label: 'Senior', badge: '20% Discount' },
  { id: 'PWD', label: 'PWD', badge: '20% Discount' },
];

const RATING_TAGS = [
  'Safe driving',
  'Accurate fare',
  'Clean vehicle',
  'Fast route',
];

export function App() {
  const [user, setUser] = useState<UserProfile | null>(() => loadUser());
  const [screen, setScreen] = useState<AppScreen>(() =>
    loadUser() ? 'planner' : 'welcome'
  );

  // Trip planning state
  const [fromPlace, setFromPlace] = useState<NagaPlace>(NAGA_PLACES[0]); // Plaza Rizal
  const [toPlace, setToPlace] = useState<NagaPlace | null>(NAGA_PLACES[1]); // SM City Naga
  const [passengerType, setPassengerType] = useState<PassengerType>(
    () => loadUser()?.passengerType || 'Regular'
  );
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-jeepney');

  // Map & modals
  const [pinMode, setPinMode] = useState<'from' | 'to' | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'from' | 'to' | null>(null);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [googleMapsApiKey, setApiKeyState] = useState(() => getGoogleMapsApiKey());
  const [toast, setToast] = useState<string | null>(null);

  // Active ride simulation state
  const [rideProgress, setRideProgress] = useState(0); // 0 to 1
  const [bookmarkedCurrent, setBookmarkedCurrent] = useState(false);

  // Rating state
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingTags, setRatingTags] = useState<string[]>(['Safe driving']);
  const [lastCompletedRecord, setLastCompletedRecord] = useState<TripRecord | null>(
    null
  );

  // Persisted collections
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>(() => loadSavedTrips());
  const [tripHistory, setTripHistory] = useState<TripRecord[]>(() =>
    loadTripHistory()
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() => loadTickets());

  const t = TRANSLATIONS[user?.language || 'en'];

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const routes = useMemo<RouteOption[]>(() => {
    if (!toPlace) return [];
    try {
      return calculateNagaRoutes(fromPlace, toPlace, passengerType);
    } catch {
      return [];
    }
  }, [fromPlace, toPlace, passengerType]);

  const activeRoute = useMemo<RouteOption | null>(() => {
    if (!routes.length) return null;
    return routes.find((r) => r.id === selectedRouteId) || routes[0];
  }, [routes, selectedRouteId]);

  // Animate vehicle along route during active_ride
  useEffect(() => {
    if (screen !== 'active_ride' || !activeRoute) return;
    setRideProgress(0);
    const interval = setInterval(() => {
      setRideProgress((prev) => {
        if (prev >= 1) {
          clearInterval(interval);
          return 1;
        }
        return Math.min(1, prev + 0.04);
      });
    }, 350);
    return () => clearInterval(interval);
  }, [screen, activeRoute]);

  // Auto-transition to arrival when simulation completes
  useEffect(() => {
    if (screen === 'active_ride' && rideProgress >= 1 && activeRoute && toPlace) {
      const timer = setTimeout(() => {
        const record: TripRecord = {
          id: `trip-${Date.now()}`,
          fromName: fromPlace.shortName,
          toName: toPlace.shortName,
          modeName: activeRoute.name,
          corridorName: activeRoute.corridorName,
          distanceKm: activeRoute.distanceKm,
          durationMin: activeRoute.durationMin,
          farePaid: activeRoute.appliedFare,
          passengerType,
          completedAt: new Date().toISOString(),
        };
        const updated = [record, ...tripHistory];
        setTripHistory(updated);
        saveTripHistory(updated);
        setLastCompletedRecord(record);
        setBookmarkedCurrent(false);
        setScreen('arrival');
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [screen, rideProgress, activeRoute, toPlace, fromPlace, passengerType, tripHistory]);

  const vehiclePosition = useMemo<LatLng | null>(() => {
    if (screen !== 'active_ride' || !activeRoute || activeRoute.path.length < 2) {
      return null;
    }
    const pts = activeRoute.path;
    const scaled = rideProgress * (pts.length - 1);
    const idx = Math.min(pts.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    return {
      lat: pts[idx].lat + (pts[idx + 1].lat - pts[idx].lat) * localT,
      lng: pts[idx].lng + (pts[idx + 1].lng - pts[idx].lng) * localT,
    };
  }, [screen, activeRoute, rideProgress]);

  const handleAuthenticate = (profile: UserProfile) => {
    setUser(profile);
    saveUser(profile);
    setPassengerType(profile.passengerType);
    setScreen('planner');
    setLocationModalOpen(true);
  };

  const handleUpdateUser = (updated: UserProfile): boolean => {
    const previousEmail = user?.email;
    if (!updated.isGuest && accountEmailExists(updated.email, updated.id)) {
      showToast('That email is already used by another account.');
      return false;
    }
    setUser(updated);
    saveUser(updated);
    if (!updated.isGuest) {
      updateAccountProfile(updated, previousEmail);
    }
    setPassengerType(updated.passengerType);
    return true;
  };

  const handleGpsPermission = (mode: 'always' | 'once' | 'deny') => {
    setLocationModalOpen(false);
    if (mode === 'deny') {
      setFromPlace(NAGA_PLACES[0]);
      showToast('Using Plaza Rizal, Centro as your Naga City starting point.');
      return;
    }
    if (!navigator.geolocation) {
      showToast('Browser GPS unavailable. Defaulted to Plaza Rizal, Naga City.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (isWithinNagaCity(latitude, longitude)) {
          const customPlace: NagaPlace = {
            id: `gps-${Date.now()}`,
            name: 'Current GPS Location (Naga City)',
            shortName: 'Current Location',
            barangay: 'Naga City',
            category: 'custom',
            lat: latitude,
            lng: longitude,
            corridors: ['Centro Loop'],
          };
          setFromPlace(customPlace);
          showToast('GPS location locked inside Naga City!');
        } else {
          setFromPlace(NAGA_PLACES[0]);
          showToast(
            'You appear outside Naga City. LargaNaga operates exclusively in Naga City — defaulted to Plaza Rizal.'
          );
        }
      },
      () => {
        setFromPlace(NAGA_PLACES[0]);
        showToast('Could not read GPS. Defaulted to Plaza Rizal, Naga City.');
      },
      { timeout: 6000 }
    );
  };

  const handlePinSelect = (mode: 'from' | 'to', latlng: LatLng) => {
    // Find nearest Naga landmark for corridor context
    let nearest = NAGA_PLACES[0];
    let bestDist = Number.POSITIVE_INFINITY;
    for (const p of NAGA_PLACES) {
      const d = haversineDistanceKm(latlng, p);
      if (d < bestDist) {
        bestDist = d;
        nearest = p;
      }
    }
    const pinned: NagaPlace = {
      id: `pin-${mode}-${Date.now()}`,
      name: `Pinned near ${nearest.shortName}`,
      shortName: `Pin (${nearest.shortName})`,
      barangay: nearest.barangay,
      category: 'custom',
      lat: latlng.lat,
      lng: latlng.lng,
      corridors: nearest.corridors,
    };
    if (mode === 'from') setFromPlace(pinned);
    else setToPlace(pinned);
    setPinMode(null);
    showToast(`Pinned ${mode === 'from' ? 'Origin' : 'Destination'} near ${nearest.shortName}`);
  };

  const handleMapPlaceClick = (place: NagaPlace) => {
    if (pinMode === 'from') {
      setFromPlace(place);
      setPinMode(null);
      return;
    }
    if (pinMode === 'to') {
      setToPlace(place);
      setPinMode(null);
      return;
    }
    if (place.id === fromPlace.id) return;
    setToPlace(place);
    showToast(`Destination set to ${place.shortName}`);
  };

  const handleSwapPlaces = () => {
    if (!toPlace) return;
    const prevFrom = fromPlace;
    setFromPlace(toPlace);
    setToPlace(prevFrom);
  };

  const handleBookmarkTrip = () => {
    if (!toPlace) return;
    const exists = savedTrips.some(
      (s) => s.from.shortName === fromPlace.shortName && s.to.shortName === toPlace.shortName
    );
    if (exists) {
      setBookmarkedCurrent(true);
      showToast('This Naga City route is already in your Saved Trips.');
      return;
    }
    const item: SavedTrip = {
      id: `saved-${Date.now()}`,
      from: fromPlace,
      to: toPlace,
      preferredMode: activeRoute?.mode,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...savedTrips];
    setSavedTrips(next);
    saveSavedTrips(next);
    setBookmarkedCurrent(true);
    showToast('Trip bookmarked to Saved Trips!');
  };

  const handleSubmitRating = () => {
    if (lastCompletedRecord) {
      const updated = tripHistory.map((item) =>
        item.id === lastCompletedRecord.id
          ? {
              ...item,
              rating: ratingStars,
              feedback: ratingComment.trim() || undefined,
              tags: ratingTags,
            }
          : item
      );
      setTripHistory(updated);
      saveTripHistory(updated);
    }
    setRatingComment('');
    setScreen('thank_you');
  };

  // Auth / Welcome screens
  if (!user) {
    if (screen === 'login') {
      return (
        <LoginView
          onBack={() => setScreen('welcome')}
          onSuccess={handleAuthenticate}
          onGoSignup={() => setScreen('signup')}
        />
      );
    }

    if (screen === 'signup') {
      return (
        <SignupView
          onBack={() => setScreen('welcome')}
          onComplete={handleAuthenticate}
        />
      );
    }

    return (
      <WelcomeView
        tagline={t.tagline}
        welcomeTitle={t.welcomeTitle}
        onContinueGuest={() => handleAuthenticate(GUEST_USER)}
        onGoLogin={() => setScreen('login')}
        onGoSignup={() => setScreen('signup')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f2]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-[500] border-b border-[#d4eadc] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setScreen('planner')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/assets/larga-naga-logo.png"
              alt="LargaNaga"
              className="h-10 w-auto object-contain"
            />
            <div className="hidden sm:block">
              <div className="text-sm font-extrabold text-[#0d4935]">LargaNaga</div>
              <div className="text-[11px] font-medium text-[#657069]">
                Naga City Transit Planner
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScreen('saved')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#eaf4ee] px-3 py-2 text-xs font-bold text-[#176b4d] transition hover:bg-[#d4eadc]"
            >
              <Bookmark className="h-4 w-4" />
              <span className="hidden sm:inline">{t.savedPlaces}</span>
              {savedTrips.length > 0 && (
                <span className="rounded-full bg-[#16a471] px-1.5 py-0.5 text-[10px] text-white">
                  {savedTrips.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              title="Check Device Location in Naga City"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f4f7f2] px-3 py-2 text-xs font-bold text-[#0d4935] transition hover:bg-[#eaf4ee]"
            >
              <LocateFixed className="h-4 w-4 text-[#16a471]" />
              <span className="hidden md:inline">GPS</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#16a471] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#176b4d]"
            >
              <User className="h-4 w-4" />
              <span>{user.firstName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[1100] max-w-sm rounded-2xl bg-[#0d4935] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Logged-in banner */}
      {screen === 'planner' && !user.isGuest && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#d4eadc] bg-[#eaf4ee] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16a471] text-xs font-extrabold text-white">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div>
                <div className="text-sm font-extrabold text-[#0d4935]">Welcome back, {user.firstName}!</div>
                <div className="text-[11px] text-[#657069]">Your {user.passengerType.toLowerCase()} fare profile is active for Naga City trips.</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="hidden rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#176b4d] shadow-sm hover:bg-[#f4f7f2] sm:inline-flex"
            >
              View Profile
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Split Layout: Left Panel (Flow) + Right Panel (Naga City Map) */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-12">
        {/* Left Interaction Column */}
        <section className="flex flex-col lg:col-span-5">
          {screen === 'planner' && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-extrabold text-[#17211b]">{t.whereTo}</h1>
                  <p className="text-xs text-[#657069]">
                    Plan jeepney, e-jeep, tricycle & e-trike trips across Naga City
                  </p>
                </div>
                <span className="rounded-full bg-[#eaf4ee] px-2.5 py-1 text-[11px] font-bold text-[#176b4d]">
                  {passengerType}
                </span>
              </div>

              {/* From / To Inputs */}
              <div className="relative space-y-2.5">
                <button
                  type="button"
                  onClick={() => setPickerTarget('from')}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] p-3.5 text-left transition hover:border-[#16a471] hover:bg-[#eaf4ee]/60"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#657069]">
                      {t.fromLabel}
                    </div>
                    <div className="truncate text-sm font-extrabold text-[#17211b]">
                      {fromPlace.name}
                    </div>
                  </div>
                  <MapPin className="h-4 w-4 shrink-0 text-[#16a471]" />
                </button>

                <button
                  type="button"
                  onClick={handleSwapPlaces}
                  title="Swap Origin and Destination"
                  className="absolute right-10 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#d4eadc] bg-white text-[#176b4d] shadow-sm transition hover:bg-[#eaf4ee]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPickerTarget('to')}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] p-3.5 text-left transition hover:border-[#16a471] hover:bg-[#eaf4ee]/60"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#657069]">
                      {t.toLabel}
                    </div>
                    <div className="truncate text-sm font-extrabold text-[#17211b]">
                      {toPlace ? toPlace.name : t.chooseDestination}
                    </div>
                  </div>
                  <Navigation className="h-4 w-4 shrink-0 text-red-500" />
                </button>
              </div>

              {/* Pin on Map Quick Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPinMode('from')}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    pinMode === 'from'
                      ? 'border-[#16a471] bg-[#16a471] text-white'
                      : 'border-[#d4eadc] bg-white text-[#0d4935] hover:bg-[#eaf4ee]'
                  }`}
                >
                  Pin From on Map
                </button>
                <button
                  type="button"
                  onClick={() => setPinMode('to')}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    pinMode === 'to'
                      ? 'border-[#16a471] bg-[#16a471] text-white'
                      : 'border-[#d4eadc] bg-white text-[#0d4935] hover:bg-[#eaf4ee]'
                  }`}
                >
                  Pin To on Map
                </button>
              </div>

              {/* Popular Quick Destinations */}
              <div>
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#657069]">
                  Popular Naga Destinations
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {NAGA_PLACES.slice(0, 6).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (p.id !== fromPlace.id) setToPlace(p);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        toPlace?.id === p.id
                          ? 'bg-[#176b4d] text-white'
                          : 'bg-[#f4f7f2] text-[#17211b] hover:bg-[#eaf4ee]'
                      }`}
                    >
                      {p.shortName}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={!toPlace || fromPlace.id === toPlace.id}
                onClick={() => setScreen('passenger')}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#16a471]/25 transition hover:bg-[#176b4d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RouteIcon className="h-4 w-4" />
                <span>{t.findRoutes}</span>
              </button>
            </div>
          )}

          {screen === 'passenger' && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreen('planner')}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h2 className="text-lg font-extrabold text-[#17211b]">
                    {t.passengerType}
                  </h2>
                  <p className="text-xs text-[#657069]">
                    {fromPlace.shortName} → {toPlace?.shortName}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {PASSENGER_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setPassengerType(card.id)}
                    className={`flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition ${
                      passengerType === card.id
                        ? 'border-[#16a471] bg-[#eaf4ee] ring-2 ring-[#16a471]/20'
                        : 'border-[#d4eadc] bg-[#f4f7f2]/50 hover:bg-[#eaf4ee]/40'
                    }`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#176b4d] shadow-sm">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="mt-3 text-sm font-extrabold text-[#17211b]">
                      {card.label}
                    </div>
                    <span
                      className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        card.id === 'Regular'
                          ? 'bg-white text-[#657069]'
                          : 'bg-[#16a471] text-white'
                      }`}
                    >
                      {card.badge}
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setScreen('routes')}
                className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#176b4d]"
              >
                Click to Continue
              </button>
            </div>
          )}

          {screen === 'routes' && toPlace && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setScreen('passenger')}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#17211b]">
                      {t.transportOptions}
                    </h2>
                    <p className="text-xs text-[#657069]">
                      From: <strong>{fromPlace.shortName}</strong> → To:{' '}
                      <strong>{toPlace.shortName}</strong>
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#eaf4ee] px-2.5 py-1 text-[11px] font-bold text-[#176b4d]">
                  {routes.length} routes
                </span>
              </div>

              <div className="space-y-2.5">
                {routes.map((route) => {
                  const isSelected = activeRoute?.id === route.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => setSelectedRouteId(route.id)}
                      className={`w-full rounded-2xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[#16a471] bg-[#eaf4ee] shadow-sm'
                          : 'border-[#d4eadc] bg-white hover:bg-[#f4f7f2]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={route.image}
                          alt={route.name}
                          className="h-12 w-14 rounded-xl bg-white object-contain p-1 shadow-sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-[#17211b]">
                              {route.name}
                            </span>
                            {route.badge && (
                              <span className="rounded-full bg-[#16a471] px-2 py-0.5 text-[10px] font-bold text-white">
                                {route.badge}
                              </span>
                            )}
                          </div>
                          <div className="truncate text-xs text-[#657069]">
                            {route.corridorName}
                          </div>
                          <div className="mt-1 text-[11px] font-medium text-[#17211b]">
                            {route.durationMin} min • {route.distanceKm} km
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-extrabold text-[#176b4d]">
                            {route.appliedFare === 0 ? 'Free' : `₱${route.appliedFare}`}
                          </div>
                          {passengerType !== 'Regular' && route.regularFare > 0 && (
                            <div className="text-[10px] text-[#657069] line-through">
                              ₱{route.regularFare}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeRoute && (
                <div className="rounded-2xl bg-[#f4f7f2] p-3.5 text-xs">
                  <div className="font-bold text-[#0d4935]">Route Steps:</div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#17211b]">
                    {activeRoute.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                disabled={!activeRoute}
                onClick={() => setScreen('active_ride')}
                className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#176b4d]"
              >
                {t.startRide}
              </button>
            </div>
          )}

          {screen === 'active_ride' && activeRoute && toPlace && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-5 shadow-sm">
              <div className="rounded-2xl bg-gradient-to-r from-[#176b4d] to-[#16a471] p-4 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#cdea72]">
                    Live Naga City Trip
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold">
                    {Math.round(rideProgress * 100)}%
                  </span>
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  {activeRoute.name} to {toPlace.shortName}
                </div>
                <div className="text-xs text-white/85">
                  {activeRoute.corridorName} • Fare: ₱{activeRoute.appliedFare} ({passengerType})
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-[#cdea72] transition-all duration-300"
                    style={{ width: `${Math.round(rideProgress * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl bg-[#f4f7f2] p-3">
                  <div className="text-[11px] font-semibold text-[#657069]">ETA Remaining</div>
                  <div className="mt-0.5 text-base font-extrabold text-[#17211b]">
                    {Math.max(1, Math.round(activeRoute.durationMin * (1 - rideProgress)))} min
                  </div>
                </div>
                <div className="rounded-2xl bg-[#f4f7f2] p-3">
                  <div className="text-[11px] font-semibold text-[#657069]">Distance Left</div>
                  <div className="mt-0.5 text-base font-extrabold text-[#17211b]">
                    {(activeRoute.distanceKm * (1 - rideProgress)).toFixed(2)} km
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#d4eadc] bg-[#eaf4ee]/60 p-3 text-xs text-[#0d4935]">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4 text-[#16a471]" />
                  <span>Safety Guard Active • Naga City Corridor</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    showToast('Emergency Naga City Commuter Hotline: 0991-929-39212')
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-bold text-red-600 shadow-sm"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  SOS
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('routes')}
                  className="rounded-2xl bg-[#f4f7f2] py-3 text-xs font-bold text-[#657069] hover:bg-gray-200"
                >
                  Cancel Ride
                </button>
                <button
                  type="button"
                  onClick={() => setRideProgress(1)}
                  className="rounded-2xl bg-[#16a471] py-3 text-xs font-bold text-white hover:bg-[#176b4d]"
                >
                  Arrive Now
                </button>
              </div>
            </div>
          )}

          {screen === 'arrival' && activeRoute && toPlace && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3 rounded-2xl bg-[#16a471] p-4 text-white">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#16a471]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-base font-extrabold">{t.arrivedTitle}</div>
                  <div className="text-xs text-white/90">
                    {toPlace.shortName} • {activeRoute.durationMin} min trip
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] p-3.5">
                  <div className="text-xs text-[#657069]">Distance</div>
                  <div className="mt-0.5 text-lg font-extrabold text-[#17211b]">
                    {activeRoute.distanceKm} km
                  </div>
                </div>
                <div className="rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] p-3.5">
                  <div className="text-xs text-[#657069]">
                    Fare paid ({passengerType})
                  </div>
                  <div className="mt-0.5 text-lg font-extrabold text-[#176b4d]">
                    ₱{activeRoute.appliedFare}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBookmarkTrip}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl border py-3 text-sm font-bold transition ${
                  bookmarkedCurrent
                    ? 'border-[#16a471] bg-[#eaf4ee] text-[#176b4d]'
                    : 'border-[#16a471] bg-white text-[#16a471] hover:bg-[#eaf4ee]'
                }`}
              >
                <Bookmark className="h-4 w-4" />
                <span>
                  {bookmarkedCurrent ? 'Trip Bookmarked!' : 'Bookmark this trip?'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setScreen('rate')}
                className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#176b4d]"
              >
                Done
              </button>
            </div>
          )}

          {screen === 'rate' && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-6 text-center shadow-sm">
              <img
                src="/assets/larga-naga-logo.png"
                alt="LargaNaga"
                className="mx-auto h-16 w-auto object-contain"
              />
              <h2 className="text-xl font-extrabold text-[#17211b]">{t.rateTrip}</h2>
              <p className="text-xs text-[#657069]">
                Help us improve Naga City commuting by sharing how your ride went.
              </p>

              <div className="flex justify-center gap-2 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingStars(star)}
                    className="transition hover:scale-110"
                  >
                    <Star
                      className={`h-9 w-9 ${
                        star <= ratingStars
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-1.5">
                {RATING_TAGS.map((tag) => {
                  const active = ratingTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setRatingTags((prev) =>
                          active ? prev.filter((x) => x !== tag) : [...prev, tag]
                        )
                      }
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        active
                          ? 'bg-[#176b4d] text-white'
                          : 'bg-[#f4f7f2] text-[#657069]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Optional: Add a comment about the route or driver..."
                className="w-full rounded-2xl border border-[#d4eadc] bg-[#f4f7f2] p-3 text-xs outline-none focus:border-[#16a471] focus:bg-white"
              />

              <button
                type="button"
                onClick={handleSubmitRating}
                className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#176b4d]"
              >
                Done
              </button>
            </div>
          )}

          {screen === 'thank_you' && (
            <div className="space-y-4 rounded-3xl border border-[#d4eadc] bg-white p-8 text-center shadow-sm">
              <img
                src="/assets/larga-naga-logo.png"
                alt="LargaNaga"
                className="mx-auto h-28 w-auto object-contain"
              />
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#eaf4ee] px-3 py-1 text-xs font-bold text-[#176b4d]">
                <Sparkles className="h-3.5 w-3.5" />
                Feedback Recorded
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#17211b]">
                {t.thankYou}
              </h2>
              <p className="text-xs text-[#657069]">
                Thank you for riding safely across Naga City with LargaNaga.
              </p>
              <button
                type="button"
                onClick={() => setScreen('planner')}
                className="w-full rounded-2xl bg-[#16a471] py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#176b4d]"
              >
                Plan Another Ride
              </button>
            </div>
          )}

          {/* Profile & Settings Screens */}
          {screen === 'profile' && (
            <ProfileHubView
              user={user}
              savedCount={savedTrips.length}
              historyCount={tripHistory.length}
              onBack={() => setScreen('planner')}
              onNavigate={setScreen}
              onLogout={() => {
                saveUser(null);
                setUser(null);
                setScreen('welcome');
              }}
              onGoLogin={() => {
                saveUser(null);
                setUser(null);
                setScreen('login');
              }}
            />
          )}

          {screen === 'edit_profile' && (
            <EditProfileView
              user={user}
              onBack={() => setScreen('profile')}
              onSave={(updated) => {
                const ok = handleUpdateUser(updated);
                if (ok) {
                  showToast('Profile information saved!');
                  setScreen('profile');
                }
              }}
            />
          )}

          {screen === 'saved' && (
            <SavedTripsView
              trips={savedTrips}
              onBack={() => setScreen('planner')}
              onUseTrip={(trip) => {
                setFromPlace(trip.from);
                setToPlace(trip.to);
                setScreen('planner');
                showToast(`Loaded ${trip.from.shortName} → ${trip.to.shortName}`);
              }}
              onRemoveTrip={(id) => {
                const next = savedTrips.filter((s) => s.id !== id);
                setSavedTrips(next);
                saveSavedTrips(next);
              }}
            />
          )}

          {screen === 'history' && (
            <TripHistoryView
              records={tripHistory}
              onBack={() => setScreen('profile')}
            />
          )}

          {screen === 'notifications' && (
            <NotificationsView
              user={user}
              onBack={() => setScreen('profile')}
              onSave={(updated) => {
                if (handleUpdateUser(updated)) {
                  showToast('Notification preferences updated!');
                  setScreen('profile');
                }
              }}
            />
          )}

          {screen === 'language' && (
            <LanguageView
              current={user.language}
              onBack={() => setScreen('profile')}
              onSelect={(lang) => {
                if (handleUpdateUser({ ...user, language: lang })) {
                  showToast('Language updated!');
                  setScreen('profile');
                }
              }}
            />
          )}

          {screen === 'support' && (
            <SupportView
              tickets={tickets}
              onBack={() => setScreen('profile')}
              onSubmitTicket={(data) => {
                const next: SupportTicket[] = [
                  {
                    ...data,
                    id: `ticket-${Date.now()}`,
                    status: 'Submitted',
                  },
                  ...tickets,
                ];
                setTickets(next);
                saveTickets(next);
                showToast('Support report submitted!');
              }}
            />
          )}

          {screen === 'contact' && (
            <ContactView onBack={() => setScreen('profile')} />
          )}

          {screen === 'privacy' && (
            <PrivacyView onBack={() => setScreen('profile')} />
          )}
        </section>

        {/* Right Column: Interactive Naga City Google/Geofenced Map */}
        <section className="flex min-h-[380px] flex-col lg:col-span-7 lg:min-h-[620px]">
          <NagaCityMap
            fromPlace={fromPlace}
            toPlace={toPlace}
            selectedRoute={
              screen === 'routes' || screen === 'active_ride' || screen === 'arrival'
                ? activeRoute
                : null
            }
            pinMode={pinMode}
            vehiclePosition={vehiclePosition}
            googleMapsApiKey={googleMapsApiKey}
            onPinSelect={handlePinSelect}
            onPlaceClick={handleMapPlaceClick}
            onCancelPinMode={() => setPinMode(null)}
            onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
            onOutOfBoundsAttempt={() =>
              showToast(
                'Outside Naga City! LargaNaga only supports locations inside Naga City, Camarines Sur.'
              )
            }
            nagaOnlyLabel={t.nagaOnlyBadge}
          />
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#657069]">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#176b4d]" />
              <span>
                Centered on Naga City ({NAGA_CITY_CENTER.lat.toFixed(4)}°N,{' '}
                {NAGA_CITY_CENTER.lng.toFixed(4)}°E)
              </span>
            </div>
            <span>
              {googleMapsApiKey
                ? 'Google Maps JS API • Strict Naga Bounds'
                : 'Built-in Naga City Map • Add Google Maps API key via key icon'}
            </span>
          </div>
        </section>
      </main>

      {/* Modals */}
      <LocationPermissionModal
        open={locationModalOpen}
        onAllow={(m) => handleGpsPermission(m)}
        onDeny={() => handleGpsPermission('deny')}
      />

      <DestinationPickerModal
        open={pickerTarget !== null}
        target={pickerTarget || 'to'}
        selectedId={pickerTarget === 'from' ? fromPlace.id : toPlace?.id}
        onSelectPlace={(place) => {
          if (pickerTarget === 'from') setFromPlace(place);
          else setToPlace(place);
          setPickerTarget(null);
        }}
        onPinOnMap={() => {
          setPinMode(pickerTarget);
          setPickerTarget(null);
        }}
        onUseCurrentLocation={() => {
          setPickerTarget(null);
          setLocationModalOpen(true);
        }}
        onClose={() => setPickerTarget(null)}
      />

      <ApiKeyModal
        open={apiKeyModalOpen}
        currentKey={googleMapsApiKey}
        onSave={(key) => {
          setGoogleMapsApiKey(key);
          setApiKeyState(key);
          showToast(
            key.trim()
              ? 'Google Maps API key applied (Naga City bounds locked)!'
              : 'Switched to built-in Naga City map.'
          );
        }}
        onClose={() => setApiKeyModalOpen(false)}
      />
    </div>
  );
}

export default App;
