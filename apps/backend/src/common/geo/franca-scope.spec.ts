import {
  FRANCA_CENTER,
  SAMU_SERVICE_RADIUS_KM,
  distanceKmFromFrancaCenter,
  isWithinServiceRadius,
} from './franca-scope';

describe('franca-scope (R2.P1)', () => {
  it('raio canônico 110 km e centro Franca', () => {
    expect(SAMU_SERVICE_RADIUS_KM).toBe(110);
    expect(FRANCA_CENTER).toEqual({ lat: -20.5386, lng: -47.4008 });
  });

  it('centro está dentro do raio', () => {
    expect(isWithinServiceRadius(FRANCA_CENTER.lat, FRANCA_CENTER.lng)).toBe(true);
  });

  it('ponto a ~105 km entra (antes ficava fora com 100 km)', () => {
    const lat = FRANCA_CENTER.lat + 105 / 111;
    const km = distanceKmFromFrancaCenter(lat, FRANCA_CENTER.lng);
    expect(km).toBeGreaterThan(100);
    expect(km).toBeLessThan(110);
    expect(isWithinServiceRadius(lat, FRANCA_CENTER.lng)).toBe(true);
  });

  it('ponto a ~150 km fica fora', () => {
    const lat = FRANCA_CENTER.lat + 150 / 111;
    expect(isWithinServiceRadius(lat, FRANCA_CENTER.lng)).toBe(false);
  });
});
