export type OsrmCircuitState = 'closed' | 'open' | 'half_open';

/** Disjuntor OSRM — 5 falhas / 60 s. Não misturar com GoogleMapsCircuit (30 min). */
export class OsrmCircuit {
  private failures = 0;
  private state: OsrmCircuitState = 'closed';
  private openedAt = 0;
  private probing = false;

  constructor(
    private readonly failMax = Number.parseInt(process.env.CIRCUIT_FAIL_MAX ?? '5', 10) || 5,
    private readonly resetMs = (Number.parseInt(process.env.CIRCUIT_RESET_TIMEOUT ?? '60', 10) || 60) * 1000,
  ) {}

  snapshot(now = Date.now()): OsrmCircuitState {
    this.maybeHalfOpen(now);
    return this.state;
  }

  openedForMs(now = Date.now()): number {
    if (this.state === 'closed') return 0;
    return Math.max(0, now - this.openedAt);
  }

  allow(now = Date.now()): boolean {
    this.maybeHalfOpen(now);
    if (this.state === 'open') return false;
    if (this.state === 'half_open') {
      if (this.probing) return false;
      this.probing = true;
      return true;
    }
    return true;
  }

  success(): void {
    this.failures = 0;
    this.probing = false;
    this.state = 'closed';
    this.openedAt = 0;
  }

  failure(now = Date.now()): void {
    this.probing = false;
    if (this.state === 'half_open') {
      this.open(now);
      return;
    }
    this.failures += 1;
    if (this.failures >= this.failMax) this.open(now);
  }

  private open(now: number): void {
    this.state = 'open';
    this.openedAt = now;
  }

  private maybeHalfOpen(now: number): void {
    if (this.state === 'open' && now - this.openedAt >= this.resetMs) {
      this.state = 'half_open';
    }
  }
}
