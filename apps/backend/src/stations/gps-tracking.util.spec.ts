import { buildRoadsPathParam, haversineDistanceMeters } from './gps-tracking.util';

describe('gps-tracking.util', () => {
  it('calcula distancia haversine em metros', () => {
    const distance = haversineDistanceMeters(
      { latitude: -20.538, longitude: -47.401 },
      { latitude: -20.539, longitude: -47.402 },
    );
    expect(distance).toBeGreaterThan(100);
    expect(distance).toBeLessThan(200);
  });

  it('monta path para Roads API', () => {
    expect(
      buildRoadsPathParam([
        { latitude: -20.538, longitude: -47.401 },
        { latitude: -20.539, longitude: -47.402 },
      ]),
    ).toBe('-20.538,-47.401|-20.539,-47.402');
  });
});
