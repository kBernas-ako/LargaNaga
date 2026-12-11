# LargaNaga — Naga City Transit & Ride Planner

> **"Making Every Ride Easier and Safe"** — Upgraded from the `LargaNaga.fig` Figma prototype into a functional React + TypeScript web application scoped strictly to **Naga City, Camarines Sur, Philippines**.

## Key Features

- **Strict Naga City Map Geofence**
  - Supports **Google Maps JavaScript API** (`restriction: { latLngBounds, strictBounds: true }`) when `VITE_GOOGLE_MAPS_API_KEY` is configured (via `.env` or the in-app key button).
  - Automatically falls back to a built-in interactive **Naga City Street Map** (Leaflet + shaded city boundary mask) so the app works immediately out of the box with zero API keys required.
  - Rejects out-of-bounds pins and out-of-city GPS coordinates outside Naga City.
- **Full Commuter Onboarding & Authentication**
  - Welcome screen (`Continue as Guest`, `Log In`, `Create Account`).
  - Demo credentials pre-wired (`Jayjo@jawjaw.com` / `jayjay123`) plus multi-step account creation with Valid ID upload verification.
- **Smart Naga City Route & Fare Calculator**
  - 18+ real Naga City landmarks & barangays (Plaza Rizal, SM City Naga, Robinsons Place Naga, NCF, Ateneo de Naga, UNC, Peñafrancia Basilica, Bicol Medical Center, Bicol Central Station, etc.).
  - Interactive **Pin on Map** for custom origins and destinations inside Naga City.
  - Real-time fare calculation for **Regular**, **Student**, **Senior Citizen**, and **PWD** (20% discount) across **Jeepney**, **Modern E-Jeep**, **Tricycle**, **E-Trike**, and **Walking**.
- **Live Trip Simulation, Bookmarks, Ratings & Support**
  - Animated route tracking with ETA, safety SOS shortcut, Arrival summary, Saved Trips bookmarking, Trip History, 5-star Ratings, Multi-language UI (**English**, **Filipino**, **Bikolano**), and Problem Reporting.

## Getting Started

```bash
npm install
npm run dev
```

### Optional: Enable Official Google Maps Tiles

Copy `.env.example` to `.env` and add your Google Maps JavaScript API key:

```env
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

Or click the **Key** icon on the top-right corner of the map inside the app.

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build production bundle
- `npm test` — Run Vitest unit tests (Naga City geofence & fare/routing checks)
