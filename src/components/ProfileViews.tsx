import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Globe,
  HelpCircle,
  History,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Shield,
  Star,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import {
  AppScreen,
  LanguageCode,
  PassengerType,
  SavedTrip,
  SupportTicket,
  TripRecord,
  UserProfile,
} from '../types';

interface ProfileHubProps {
  user: UserProfile;
  savedCount: number;
  historyCount: number;
  onBack: () => void;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
  onGoLogin: () => void;
}

export const ProfileHubView: React.FC<ProfileHubProps> = ({
  user,
  savedCount,
  historyCount,
  onBack,
  onNavigate,
  onLogout,
  onGoLogin,
}) => {
  const initials = `${user.firstName?.[0] || 'L'}${user.lastName?.[0] || 'N'}`.toUpperCase();

  const menuItems: {
    label: string;
    sub?: string;
    icon: React.ReactNode;
    screen: AppScreen;
  }[] = [
    {
      label: 'Edit Profile Information',
      sub: `${user.passengerType} • ${user.address}`,
      icon: <User className="h-4 w-4 text-[#176b4d]" />,
      screen: 'edit_profile',
    },
    {
      label: 'Saved Trips & Bookmarks',
      sub: `${savedCount} saved route${savedCount === 1 ? '' : 's'}`,
      icon: <Bookmark className="h-4 w-4 text-[#176b4d]" />,
      screen: 'saved',
    },
    {
      label: 'Trip History & Ratings',
      sub: `${historyCount} completed ride${historyCount === 1 ? '' : 's'}`,
      icon: <History className="h-4 w-4 text-[#176b4d]" />,
      screen: 'history',
    },
    {
      label: 'Notifications',
      sub: user.notificationsEnabled ? 'ON' : 'OFF',
      icon: <Bell className="h-4 w-4 text-[#176b4d]" />,
      screen: 'notifications',
    },
    {
      label: 'Language',
      sub:
        user.language === 'en'
          ? 'English'
          : user.language === 'fil'
          ? 'Filipino'
          : 'Bikolano (Naga)',
      icon: <Globe className="h-4 w-4 text-[#176b4d]" />,
      screen: 'language',
    },
    {
      label: 'Help & Support',
      sub: 'Report a problem',
      icon: <HelpCircle className="h-4 w-4 text-[#176b4d]" />,
      screen: 'support',
    },
    {
      label: 'Contact Us',
      sub: 'LargaNaga.com • 099192939212',
      icon: <Phone className="h-4 w-4 text-[#176b4d]" />,
      screen: 'contact',
    },
    {
      label: 'Privacy Policy',
      sub: 'Location & data protection',
      icon: <Shield className="h-4 w-4 text-[#176b4d]" />,
      screen: 'privacy',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white shadow-sm hover:bg-[#176b4d]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-lg font-extrabold text-[#17211b]">Profile & Settings</h2>
          <p className="text-xs text-[#657069]">Manage your LargaNaga commuter account</p>
        </div>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-[#176b4d] to-[#0d4935] p-5 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#cdea72] text-lg font-extrabold text-[#0d4935]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-extrabold">
              {user.firstName} {user.lastName}
            </div>
            <div className="truncate text-xs text-white/80">
              {user.isGuest ? 'Guest Commuter Session' : user.email}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
              <span>{user.passengerType}</span>
              {user.idVerified && <span className="text-[#cdea72]">• Verified ID</span>}
            </div>
          </div>
        </div>

        {user.isGuest && (
          <button
            type="button"
            onClick={onGoLogin}
            className="mt-4 w-full rounded-xl bg-[#cdea72] py-2 text-xs font-extrabold text-[#0d4935] hover:bg-white"
          >
            Log In or Create Account to Sync Trips
          </button>
        )}
      </div>

      <div className="divide-y divide-[#eaf4ee] overflow-hidden rounded-3xl border border-[#d4eadc] bg-white">
        {menuItems.map((item) => (
          <button
            key={item.screen}
            type="button"
            onClick={() => onNavigate(item.screen)}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-[#f4f7f2]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ee]">
                {item.icon}
              </div>
              <div>
                <div className="text-sm font-bold text-[#17211b]">{item.label}</div>
                {item.sub && <div className="text-xs text-[#657069]">{item.sub}</div>}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#657069]" />
          </button>
        ))}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-red-600 transition hover:bg-red-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50">
              <LogOut className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-sm font-bold">
              {user.isGuest ? 'Exit Guest Session' : 'Log Out'}
            </div>
          </div>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const EditProfileView: React.FC<{
  user: UserProfile;
  onBack: () => void;
  onSave: (updated: UserProfile) => void;
}> = ({ user, onBack, onSave }) => {
  const [form, setForm] = useState<UserProfile>(user);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold text-[#17211b]">Edit Profile Information</h2>
      </div>

      <div className="space-y-3 rounded-3xl border border-[#d4eadc] bg-white p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0d4935]">First Name</label>
            <input
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0d4935]">Last Name</label>
            <input
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Phone Number</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Address (Naga City)</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0d4935]">Date of Birth</label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#0d4935]">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value as any })}
              className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Passenger Type</label>
          <select
            value={form.passengerType}
            onChange={(e) =>
              setForm({ ...form, passengerType: e.target.value as PassengerType })
            }
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          >
            <option value="Regular">Regular</option>
            <option value="Student">Student (20% Discount)</option>
            <option value="Senior">Senior Citizen (20% Discount)</option>
            <option value="PWD">PWD (20% Discount)</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#16a471] py-3 text-sm font-bold text-white hover:bg-[#176b4d]"
        >
          Save and Change
        </button>
      </div>
    </form>
  );
};

export const SavedTripsView: React.FC<{
  trips: SavedTrip[];
  onBack: () => void;
  onUseTrip: (trip: SavedTrip) => void;
  onRemoveTrip: (id: string) => void;
}> = ({ trips, onBack, onUseTrip, onRemoveTrip }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h2 className="text-lg font-extrabold text-[#17211b]">Saved Trips & Places</h2>
    </div>

    {trips.length === 0 ? (
      <div className="rounded-3xl border border-[#d4eadc] bg-white p-8 text-center">
        <Bookmark className="mx-auto h-10 w-10 text-[#a9d5ba]" />
        <p className="mt-3 text-sm font-bold text-[#17211b]">No saved trips yet</p>
        <p className="mt-1 text-xs text-[#657069]">
          Complete a ride or click “Save trip” to bookmark your regular Naga City routes.
        </p>
      </div>
    ) : (
      <div className="space-y-2.5">
        {trips.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between rounded-2xl border border-[#d4eadc] bg-white p-4 shadow-sm"
          >
            <button
              type="button"
              onClick={() => onUseTrip(t)}
              className="min-w-0 flex-1 text-left"
            >
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#17211b]">
                <MapPin className="h-4 w-4 shrink-0 text-[#16a471]" />
                <span className="truncate">
                  {t.from.shortName} → {t.to.shortName}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#657069]">
                Tap to load this Naga City route
              </div>
            </button>
            <button
              type="button"
              onClick={() => onRemoveTrip(t.id)}
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const TripHistoryView: React.FC<{
  records: TripRecord[];
  onBack: () => void;
}> = ({ records, onBack }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h2 className="text-lg font-extrabold text-[#17211b]">Recent Activity & History</h2>
    </div>

    {records.length === 0 ? (
      <div className="rounded-3xl border border-[#d4eadc] bg-white p-8 text-center">
        <Clock className="mx-auto h-10 w-10 text-[#a9d5ba]" />
        <p className="mt-3 text-sm font-bold text-[#17211b]">No rides completed yet</p>
        <p className="mt-1 text-xs text-[#657069]">
          Your completed Naga City trips, fares, and ratings will appear here.
        </p>
      </div>
    ) : (
      <div className="space-y-2.5">
        {records.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-[#d4eadc] bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold text-[#17211b]">
                  {r.fromName} → {r.toName}
                </div>
                <div className="text-xs text-[#657069]">
                  {r.modeName} • {r.distanceKm} km • {r.durationMin} min
                </div>
              </div>
              <span className="rounded-full bg-[#eaf4ee] px-2.5 py-1 text-xs font-extrabold text-[#176b4d]">
                ₱{r.farePaid}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#657069]">
              <span>{new Date(r.completedAt).toLocaleString()}</span>
              {r.rating && (
                <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {r.rating}/5
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const NotificationsView: React.FC<{
  user: UserProfile;
  onBack: () => void;
  onSave: (updated: UserProfile) => void;
}> = ({ user, onBack, onSave }) => {
  const [enabled, setEnabled] = useState(user.notificationsEnabled);
  const [rideAlerts, setRideAlerts] = useState(user.rideAlerts);
  const [fareAlerts, setFareAlerts] = useState(user.fareAlerts);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold text-[#17211b]">Notifications</h2>
      </div>

      <div className="space-y-3 rounded-3xl border border-[#d4eadc] bg-white p-5">
        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#f4f7f2] p-3.5">
          <div>
            <div className="text-sm font-bold text-[#17211b]">Enable Notifications</div>
            <div className="text-xs text-[#657069]">Master alert setting</div>
          </div>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="h-5 w-5 accent-[#16a471]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#f4f7f2] p-3.5">
          <div>
            <div className="text-sm font-bold text-[#17211b]">Arrival & Stop Alerts</div>
            <div className="text-xs text-[#657069]">Notify when nearing destination</div>
          </div>
          <input
            type="checkbox"
            checked={rideAlerts}
            disabled={!enabled}
            onChange={(e) => setRideAlerts(e.target.checked)}
            className="h-5 w-5 accent-[#16a471]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-[#f4f7f2] p-3.5">
          <div>
            <div className="text-sm font-bold text-[#17211b]">Naga City Fare & Route Advisories</div>
            <div className="text-xs text-[#657069]">Peñafrancia re-routing & LTFRB updates</div>
          </div>
          <input
            type="checkbox"
            checked={fareAlerts}
            disabled={!enabled}
            onChange={(e) => setFareAlerts(e.target.checked)}
            className="h-5 w-5 accent-[#16a471]"
          />
        </label>

        <button
          type="button"
          onClick={() =>
            onSave({
              ...user,
              notificationsEnabled: enabled,
              rideAlerts,
              fareAlerts,
            })
          }
          className="w-full rounded-2xl bg-[#16a471] py-3 text-sm font-bold text-white hover:bg-[#176b4d]"
        >
          Save and Change
        </button>
      </div>
    </div>
  );
};

export const LanguageView: React.FC<{
  current: LanguageCode;
  onBack: () => void;
  onSelect: (lang: LanguageCode) => void;
}> = ({ current, onBack, onSelect }) => {
  const [selected, setSelected] = useState<LanguageCode>(current);
  const langs: { code: LanguageCode; name: string; native: string }[] = [
    { code: 'en', name: 'English', native: 'Default UI language' },
    { code: 'fil', name: 'Filipino / Tagalog', native: 'Wikang Pambansa' },
    { code: 'bik', name: 'Bikolano (Bikol-Naga)', native: 'Tataramon kan Naga' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold text-[#17211b]">Language</h2>
      </div>

      <div className="space-y-2.5 rounded-3xl border border-[#d4eadc] bg-white p-5">
        {langs.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setSelected(l.code)}
            className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left ${
              selected === l.code
                ? 'border-[#16a471] bg-[#eaf4ee]'
                : 'border-[#d4eadc] bg-white'
            }`}
          >
            <div>
              <div className="text-sm font-bold text-[#17211b]">{l.name}</div>
              <div className="text-xs text-[#657069]">{l.native}</div>
            </div>
            {selected === l.code && <Check className="h-5 w-5 text-[#16a471]" />}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onSelect(selected)}
          className="mt-2 w-full rounded-2xl bg-[#16a471] py-3 text-sm font-bold text-white hover:bg-[#176b4d]"
        >
          Save and Change
        </button>
      </div>
    </div>
  );
};

export const SupportView: React.FC<{
  tickets: SupportTicket[];
  onBack: () => void;
  onSubmitTicket: (ticket: Omit<SupportTicket, 'id' | 'status'>) => void;
}> = ({ tickets, onBack, onSubmitTicket }) => {
  const [category, setCategory] = useState('Fare Discrepancy');
  const [description, setDescription] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [dateReported, setDateReported] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [submittedMsg, setSubmittedMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSubmitTicket({
      category,
      description: description.trim(),
      dateReported,
      photoName: photoName || undefined,
    });
    setDescription('');
    setPhotoName('');
    setSubmittedMsg(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-extrabold text-[#17211b]">Help & Support</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-3xl border border-[#d4eadc] bg-white p-5"
      >
        <div className="text-sm font-extrabold text-[#17211b]">Report a Problem</div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Issue Type</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none"
          >
            <option>Fare Discrepancy</option>
            <option>Wrong Route / Stop</option>
            <option>Safety / Driver Concern</option>
            <option>App / Map Bug</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Date Reported</label>
          <input
            type="date"
            value={dateReported}
            onChange={(e) => setDateReported(e.target.value)}
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened during your Naga City trip..."
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3 py-2 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          />
        </div>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#a9d5ba] bg-[#f4f7f2] py-2.5 text-xs font-bold text-[#0d4935] hover:bg-[#eaf4ee]">
          <Upload className="h-4 w-4" />
          <span>{photoName || 'Upload photo of your problem (optional)'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')}
            className="hidden"
          />
        </label>

        {submittedMsg && (
          <div className="rounded-xl bg-[#eaf4ee] p-3 text-xs font-bold text-[#0d4935]">
            Report submitted! Please wait for the notification process of your report.
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#16a471] py-3 text-sm font-bold text-white hover:bg-[#176b4d]"
        >
          Click to Continue
        </button>
      </form>

      {tickets.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#657069]">
            Submitted Reports
          </div>
          {tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#d4eadc] bg-white p-3.5 text-xs"
            >
              <div className="flex items-center justify-between font-bold text-[#17211b]">
                <span>{t.category}</span>
                <span className="rounded-full bg-[#eaf4ee] px-2 py-0.5 text-[10px] text-[#176b4d]">
                  {t.status}
                </span>
              </div>
              <p className="mt-1 text-[#657069]">{t.description}</p>
              <div className="mt-1 text-[10px] text-[#657069]">{t.dateReported}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ContactView: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h2 className="text-lg font-extrabold text-[#17211b]">Contact Us</h2>
    </div>

    <div className="space-y-3 rounded-3xl border border-[#d4eadc] bg-white p-5 text-sm">
      <div className="flex items-center gap-3 rounded-2xl bg-[#f4f7f2] p-3.5">
        <Globe className="h-5 w-5 text-[#176b4d]" />
        <div>
          <div className="text-xs text-[#657069]">Website</div>
          <div className="font-bold text-[#17211b]">LargaNaga.com</div>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-[#f4f7f2] p-3.5">
        <Mail className="h-5 w-5 text-[#176b4d]" />
        <div>
          <div className="text-xs text-[#657069]">Email Support</div>
          <div className="font-bold text-[#17211b]">LargaNaga@yawyaw.com</div>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-[#f4f7f2] p-3.5">
        <Phone className="h-5 w-5 text-[#176b4d]" />
        <div>
          <div className="text-xs text-[#657069]">Commuter Concern Hotline</div>
          <div className="font-bold text-[#17211b]">099192939212</div>
        </div>
      </div>
    </div>
  </div>
);

export const PrivacyView: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16a471] text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h2 className="text-lg font-extrabold text-[#17211b]">Privacy Policy</h2>
    </div>

    <div className="space-y-3 rounded-3xl border border-[#d4eadc] bg-white p-5 text-xs leading-relaxed text-[#657069]">
      <p className="font-bold text-[#17211b]">Naga City Location Scope</p>
      <p>
        LargaNaga restricts all map rendering, destination search, and GPS pinning strictly
        within Naga City, Camarines Sur, Philippines. Your coordinates are processed locally
        in your browser to compute public transit routes and fares.
      </p>
      <p className="font-bold text-[#17211b]">Account & Discount Verification</p>
      <p>
        Profile details, saved trips, and ID verification statuses are stored securely in your
        browser storage so your Student, Senior, or PWD fare discounts persist across sessions.
      </p>
    </div>
  </div>
);
