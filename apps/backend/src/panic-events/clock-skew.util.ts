/** S1.P1 (SUG-001): relógio do aparelho nunca recusa socorro; só clampa, mede e sinaliza. */
export type ClockSkewResult = {
  /** Valor seguro para gravar: nunca no futuro do servidor. */
  capturedAt: Date;
  /** Valor original do aparelho; null se ilegível ou ausente. */
  capturedAtDeviceRaw: Date | null;
  /** Desvio em segundos (positivo = aparelho adiantado); 0 se ilegível. */
  clockSkewS: number;
  /** Acima da tolerância: sinalizar no painel e auditar. */
  suspect: boolean;
};

export function clockSkewToleranceS(): number {
  const parsed = Number(process.env.CLOCK_SKEW_TOLERANCE_S);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 60;
}

export function resolveCapturedAt(raw: string | Date | null | undefined, now = new Date()): ClockSkewResult {
  const device = raw == null || raw === '' ? null : new Date(raw);
  if (!device || !Number.isFinite(device.getTime())) {
    return { capturedAt: now, capturedAtDeviceRaw: null, clockSkewS: 0, suspect: false };
  }
  const clockSkewS = Math.round((device.getTime() - now.getTime()) / 1000);
  return {
    capturedAt: device.getTime() > now.getTime() ? now : device,
    capturedAtDeviceRaw: device,
    clockSkewS,
    suspect: Math.abs(clockSkewS) > clockSkewToleranceS(),
  };
}
