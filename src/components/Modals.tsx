import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { NAGA_CITY_BOUNDS, NAGA_PLACES } from '../data/nagaCity';
import { NagaPlace } from '../types';

interface LocationPermissionModalProps {
  open: boolean;
  onAllow: (mode: 'always' | 'once') => void;
  onDeny: () => void;
}

export const LocationPermissionModal: React.FC<LocationPermissionModalProps> = ({
  open,
  onAllow,
  onDeny,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf4ee] text-[#176b4d]">
          <LocateFixed className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-extrabold text-[#17211b]">
          Allow LargaNaga to access this device’s location?
        </h3>
        <p className="mt-1.5 text-xs text-[#657069]">
          Your GPS is only used to pinpoint your pickup location inside Naga City, Camarines Sur.
        </p>

        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={() => onAllow('always')}
            className="w-full rounded-xl bg-[#16a471] py-2.5 text-sm font-bold text-white hover:bg-[#176b4d]"
          >
            While using the app
          </button>
          <button
            type="button"
            onClick={() => onAllow('once')}
            className="w-full rounded-xl bg-[#eaf4ee] py-2.5 text-sm font-bold text-[#0d4935] hover:bg-[#d4eadc]"
          >
            Only this time
          </button>
          <button
            type="button"
            onClick={onDeny}
            className="w-full rounded-xl bg-[#f4f7f2] py-2.5 text-sm font-bold text-[#657069] hover:bg-gray-200"
          >
            Deny (Use Plaza Rizal default)
          </button>
        </div>
      </div>
    </div>
  );
};

interface DestinationPickerModalProps {
  open: boolean;
  target: 'from' | 'to';
  selectedId?: string;
  onSelectPlace: (place: NagaPlace) => void;
  onPinOnMap: () => void;
  onUseCurrentLocation?: () => void;
  onClose: () => void;
}

const CATEGORIES: { id: string; label: string }[] = [
  { id: 'all', label: 'All Naga' },
  { id: 'mall', label: 'Malls' },
  { id: 'school', label: 'Schools' },
  { id: 'church', label: 'Churches' },
  { id: 'transport', label: 'Terminals' },
  { id: 'hospital', label: 'Hospitals' },
  { id: 'landmark', label: 'Landmarks' },
];

export const DestinationPickerModal: React.FC<DestinationPickerModalProps> = ({
  open,
  target,
  selectedId,
  onSelectPlace,
  onPinOnMap,
  onUseCurrentLocation,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NAGA_PLACES.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.barangay.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#eaf4ee] px-5 py-4">
          <div>
            <h3 className="text-base font-extrabold text-[#17211b]">
              {target === 'from' ? 'Choose Origin (Naga City)' : 'Choose Destination (Naga City)'}
            </h3>
            <p className="text-[11px] font-medium text-[#657069]">
              Only locations inside Naga City, Camarines Sur are shown
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f7f2] text-[#17211b] hover:bg-[#eaf4ee]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#657069]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SM Naga, NCF, Plaza Rizal, barangay..."
              autoFocus
              className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#16a471] focus:bg-white"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition ${
                  category === c.id
                    ? 'bg-[#176b4d] text-white'
                    : 'bg-[#f4f7f2] text-[#657069] hover:bg-[#eaf4ee]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onPinOnMap}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#16a471] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#176b4d]"
            >
              <MapPin className="h-4 w-4" />
              <span>Pin Location on Map</span>
            </button>
            {target === 'from' && onUseCurrentLocation && (
              <button
                type="button"
                onClick={onUseCurrentLocation}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#eaf4ee] px-3 py-2.5 text-xs font-bold text-[#0d4935] transition hover:bg-[#d4eadc]"
              >
                <Navigation className="h-4 w-4" />
                <span>Use Device GPS</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto px-4 pb-5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#f4f7f2] p-6 text-center text-xs text-[#657069]">
              No matching Naga City landmark found. Try “Pin Location on Map” to tap any street inside Naga City.
            </div>
          ) : (
            filtered.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => onSelectPlace(place)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition ${
                  place.id === selectedId
                    ? 'border-[#16a471] bg-[#eaf4ee]'
                    : 'border-transparent bg-[#f4f7f2]/70 hover:border-[#d4eadc] hover:bg-[#eaf4ee]/50'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-sm font-bold text-[#17211b]">
                    {place.name}
                  </div>
                  <div className="text-xs text-[#657069]">Brgy. {place.barangay}</div>
                </div>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#176b4d] shadow-sm">
                  {place.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface ApiKeyModalProps {
  open: boolean;
  currentKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  open,
  currentKey,
  onSave,
  onClose,
}) => {
  const [val, setVal] = useState(currentKey);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eaf4ee] text-[#176b4d]">
              <KeyRound className="h-4 w-4" />
            </div>
            <h3 className="text-base font-extrabold text-[#17211b]">
              Google Maps API Configuration
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f7f2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#657069]">
          LargaNaga enforces strict Naga City boundaries (
          {NAGA_CITY_BOUNDS.south.toFixed(3)}°N – {NAGA_CITY_BOUNDS.north.toFixed(3)}°N,{' '}
          {NAGA_CITY_BOUNDS.west.toFixed(3)}°E – {NAGA_CITY_BOUNDS.east.toFixed(3)}°E). Add
          your Google Maps JavaScript API key below (or via <code>VITE_GOOGLE_MAPS_API_KEY</code>{' '}
          in <code>.env</code>) to use official Google Maps tiles with <code>strictBounds</code>.
        </p>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold text-[#0d4935]">
            Google Maps API Key (optional)
          </label>
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full rounded-xl border border-[#d4eadc] bg-[#f4f7f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#16a471] focus:bg-white"
          />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#eaf4ee] p-3 text-[11px] text-[#0d4935]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Leave blank to continue using the built-in interactive Naga City street map (no API key required).
          </span>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#f4f7f2] px-4 py-2 text-xs font-bold text-[#657069]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(val);
              onClose();
            }}
            className="rounded-xl bg-[#16a471] px-4 py-2 text-xs font-bold text-white hover:bg-[#176b4d]"
          >
            Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
};
