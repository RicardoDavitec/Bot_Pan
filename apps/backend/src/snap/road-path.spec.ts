import { downsampleRoadPath, flattenTrackPath, isExcessiveDetour, parseRoadPath, splitRowsByGap } from './road-path';

describe('road-path', () => {
  it('parseRoadPath aceita lat/lng', () => {
    expect(parseRoadPath([{ lat: -20.53, lng: -47.4 }])).toEqual([
      { latitude: -20.53, longitude: -47.4 },
    ]);
  });

  it('flattenTrackPath ignora ping orfao antes do primeiro trecho de rua', () => {
    const path = flattenTrackPath([
      { latitude: 9, longitude: 9 },
      {
        latitude: 3,
        longitude: 3,
        roadPath: [
          { lat: 1, lng: 1 },
          { lat: 2, lng: 1 },
          { lat: 2, lng: 3 },
        ],
      },
      { latitude: 4, longitude: 4 },
    ]);
    expect(path).toEqual([
      { latitude: 1, longitude: 1 },
      { latitude: 2, longitude: 1 },
      { latitude: 2, longitude: 3 },
      { latitude: 4, longitude: 4 },
    ]);
  });

  it('downsampleRoadPath preserva extremos', () => {
    const pts = Array.from({ length: 20 }, (_, i) => ({ lat: i, lng: 0 }));
    const out = downsampleRoadPath(pts, 5);
    expect(out).toHaveLength(5);
    expect(out[0]).toEqual({ lat: 0, lng: 0 });
    expect(out[4]).toEqual({ lat: 19, lng: 0 });
  });

  it('isExcessiveDetour detecta volta de quarteirao', () => {
    const from = { lat: -20.5392, lng: -47.4006 };
    const to = { lat: -20.5392, lng: -47.3994 };
    const loop = [
      from,
      { lat: -20.5383, lng: -47.4006 },
      { lat: -20.5383, lng: -47.3994 },
      to,
    ];
    expect(isExcessiveDetour(loop, from, to)).toBe(true);
    expect(isExcessiveDetour([from, to], from, to)).toBe(false);
  });

  it('splitRowsByGap parte missoes com intervalo acima do gap', () => {
    const t0 = new Date('2026-07-01T10:00:00Z');
    const t1 = new Date('2026-07-01T10:05:00Z');
    const t2 = new Date('2026-07-01T12:00:00Z');
    const segments = splitRowsByGap(
      [
        { capturedAt: t0, id: 'a' },
        { capturedAt: t1, id: 'b' },
        { capturedAt: t2, id: 'c' },
      ],
      10 * 60_000,
    );
    expect(segments).toHaveLength(2);
    expect(segments[0].map((r) => r.id)).toEqual(['a', 'b']);
    expect(segments[1].map((r) => r.id)).toEqual(['c']);
  });
});
