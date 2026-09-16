import { OsrmCircuit } from './osrm-circuit';

describe('OsrmCircuit (R3.P2)', () => {
  it('abre apos 5 falhas e nao mistura com 30 min do Directions', () => {
    const c = new OsrmCircuit(5, 60_000);
    const t0 = 1_000_000;
    for (let i = 0; i < 4; i++) c.failure(t0);
    expect(c.snapshot(t0)).toBe('closed');
    expect(c.allow(t0)).toBe(true);
    c.failure(t0);
    expect(c.snapshot(t0)).toBe('open');
    expect(c.allow(t0 + 1000)).toBe(false);
    expect(c.openedForMs(t0 + 1000)).toBe(1000);
  });

  it('half-open apos 60 s e fecha no probe ok', () => {
    const c = new OsrmCircuit(1, 60_000);
    const t0 = 5_000_000;
    c.failure(t0);
    expect(c.allow(t0 + 59_000)).toBe(false);
    expect(c.snapshot(t0 + 60_000)).toBe('half_open');
    expect(c.allow(t0 + 60_000)).toBe(true);
    expect(c.allow(t0 + 60_001)).toBe(false);
    c.success();
    expect(c.snapshot(t0 + 61_000)).toBe('closed');
  });

  it('probe falho reabre', () => {
    const c = new OsrmCircuit(1, 10_000);
    const t0 = 0;
    c.failure(t0);
    expect(c.allow(t0 + 10_000)).toBe(true);
    c.failure(t0 + 10_000);
    expect(c.snapshot(t0 + 10_001)).toBe('open');
  });
});
