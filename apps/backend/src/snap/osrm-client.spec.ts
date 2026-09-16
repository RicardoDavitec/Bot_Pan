import { osrmNearest, osrmRoute, osrmMatch } from './osrm-client';

describe('osrmNearest', () => {
  it('lê location [lng,lat] quando code Ok', async () => {
    const fetchFn = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        code: 'Ok',
        waypoints: [{ location: [-47.400904, -20.538578] }],
      }),
    });
    const out = await osrmNearest('http://osrm:5000', -20.5386, -47.4008, 500, fetchFn);
    expect(out).toEqual({ lng: -47.400904, lat: -20.538578 });
    expect(String(fetchFn.mock.calls[0][0])).toContain('/nearest/v1/driving/-47.4008,-20.5386');
  });

  it('timeout abort devolve null', async () => {
    const fetchFn = jest.fn().mockImplementation((_url, init: { signal: AbortSignal }) => {
      return new Promise((_, reject) => {
        init.signal.addEventListener('abort', () => reject(new Error('aborted')));
      });
    });
    const out = await osrmNearest('http://osrm:5000', -20.53, -47.4, 20, fetchFn);
    expect(out).toBeNull();
  });
});

describe('osrmRoute', () => {
  it('lê coordinates GeoJSON [lng,lat]', async () => {
    const fetchFn = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        code: 'Ok',
        routes: [
          {
            geometry: {
              coordinates: [
                [-47.401, -20.539],
                [-47.4005, -20.539],
                [-47.4, -20.5388],
              ],
            },
          },
        ],
      }),
    });
    const out = await osrmRoute(
      'http://osrm:5000',
      { lat: -20.539, lng: -47.401 },
      { lat: -20.5388, lng: -47.4 },
      500,
      fetchFn,
    );
    expect(out).toEqual([
      { lng: -47.401, lat: -20.539 },
      { lng: -47.4005, lat: -20.539 },
      { lng: -47.4, lat: -20.5388 },
    ]);
    expect(String(fetchFn.mock.calls[0][0])).toContain('/route/v1/driving/-47.401,-20.539;-47.4,-20.5388');
    expect(String(fetchFn.mock.calls[0][0])).toContain('geometries=geojson');
  });
});

describe('osrmMatch', () => {
  it('lê tracepoints e geometry GeoJSON', async () => {
    const fetchFn = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        code: 'Ok',
        matchings: [
          {
            geometry: {
              coordinates: [
                [-47.401, -20.539],
                [-47.4, -20.539],
              ],
            },
          },
        ],
        tracepoints: [{ location: [-47.401, -20.539] }, { location: [-47.4, -20.539] }],
      }),
    });
    const out = await osrmMatch(
      'http://osrm:5000',
      [
        { lat: -20.5392, lng: -47.4011 },
        { lat: -20.5391, lng: -47.4001 },
      ],
      500,
      { radiusesM: [40, 40] },
      fetchFn,
    );
    expect(out?.geometry).toHaveLength(2);
    expect(out?.snapped[1]).toEqual({ lng: -47.4, lat: -20.539 });
    expect(String(fetchFn.mock.calls[0][0])).toContain('/match/v1/driving/');
    expect(String(fetchFn.mock.calls[0][0])).toContain('radiuses=40;40');
  });
});
