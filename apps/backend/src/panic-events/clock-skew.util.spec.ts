import { resolveCapturedAt } from './clock-skew.util';

describe('resolveCapturedAt (S1.P1 / SUG-001)', () => {
  const now = new Date('2026-10-14T12:00:00.000Z');

  it('aparelho +10 min: aceita, grava o horário do servidor e mede ~600 s', () => {
    const r = resolveCapturedAt('2026-10-14T12:10:00.000Z', now);
    expect(r.capturedAt).toEqual(now);
    expect(r.capturedAtDeviceRaw?.toISOString()).toBe('2026-10-14T12:10:00.000Z');
    expect(r.clockSkewS).toBe(600);
    expect(r.suspect).toBe(true);
  });

  it('aparelho +2 dias: capturedAt = servidor', () => {
    const r = resolveCapturedAt('2026-10-16T12:00:00.000Z', now);
    expect(r.capturedAt).toEqual(now);
    expect(r.clockSkewS).toBe(172800);
  });

  it('capturedAt ilegível ou ausente: horário do servidor, sem desvio', () => {
    for (const raw of ['abc', '', null, undefined]) {
      const r = resolveCapturedAt(raw, now);
      expect(r.capturedAt).toEqual(now);
      expect(r.capturedAtDeviceRaw).toBeNull();
      expect(r.clockSkewS).toBe(0);
      expect(r.suspect).toBe(false);
    }
  });

  it('aparelho atrasado: mantém o valor do aparelho (passado não é clampado)', () => {
    const r = resolveCapturedAt('2026-10-14T11:59:30.000Z', now);
    expect(r.capturedAt.toISOString()).toBe('2026-10-14T11:59:30.000Z');
    expect(r.clockSkewS).toBe(-30);
    expect(r.suspect).toBe(false);
  });

  it('tolerância por CLOCK_SKEW_TOLERANCE_S', () => {
    const prev = process.env.CLOCK_SKEW_TOLERANCE_S;
    process.env.CLOCK_SKEW_TOLERANCE_S = '10';
    try {
      expect(resolveCapturedAt('2026-10-14T12:00:20.000Z', now).suspect).toBe(true);
    } finally {
      if (prev === undefined) delete process.env.CLOCK_SKEW_TOLERANCE_S;
      else process.env.CLOCK_SKEW_TOLERANCE_S = prev;
    }
  });
});
