import { describe, expect, it } from 'vitest';
import {
  clampToNagaCity,
  isWithinNagaCity,
  NAGA_CITY_BOUNDS,
  NAGA_PLACES,
} from '../src/data/nagaCity';
import { applyPassengerDiscount, calculateNagaRoutes } from '../src/utils/routing';

describe('Naga City Geofence', () => {
  it('accepts all built-in Naga City landmarks', () => {
    for (const place of NAGA_PLACES) {
      expect(isWithinNagaCity(place.lat, place.lng)).toBe(true);
    }
  });

  it('rejects coordinates outside Naga City (e.g., Manila and Legazpi)', () => {
    expect(isWithinNagaCity(14.5995, 120.9842)).toBe(false); // Manila
    expect(isWithinNagaCity(13.1391, 123.7438)).toBe(false); // Legazpi
  });

  it('clamps out-of-bounds coordinates back inside Naga City bounds', () => {
    const clamped = clampToNagaCity(14.5, 121.0);
    expect(clamped.lat).toBe(NAGA_CITY_BOUNDS.north);
    expect(clamped.lng).toBe(NAGA_CITY_BOUNDS.west);
    expect(isWithinNagaCity(clamped.lat, clamped.lng)).toBe(true);
  });
});

describe('Naga City Transit Routing & Fares', () => {
  const plazaRizal = NAGA_PLACES.find((p) => p.id === 'plaza-rizal')!;
  const smNaga = NAGA_PLACES.find((p) => p.id === 'sm-city-naga')!;

  it('computes routes between Plaza Rizal and SM City Naga', () => {
    const routes = calculateNagaRoutes(plazaRizal, smNaga, 'Regular');
    expect(routes.length).toBeGreaterThanOrEqual(4);
    const jeep = routes.find((r) => r.mode === 'jeepney')!;
    expect(jeep.appliedFare).toBe(13);
    expect(jeep.path.length).toBeGreaterThanOrEqual(2);
  });

  it('applies 20% discount for Student, Senior, and PWD commuters', () => {
    expect(applyPassengerDiscount(13, 'Regular')).toBe(13);
    expect(applyPassengerDiscount(13, 'Student')).toBe(10);
    expect(applyPassengerDiscount(15, 'Senior')).toBe(12);
    expect(applyPassengerDiscount(15, 'PWD')).toBe(12);
  });

  it('throws if origin or destination is outside Naga City', () => {
    const manila = { ...plazaRizal, id: 'manila', lat: 14.5995, lng: 120.9842 };
    expect(() => calculateNagaRoutes(manila, smNaga, 'Regular')).toThrow(
      /Naga City/i
    );
  });
});
