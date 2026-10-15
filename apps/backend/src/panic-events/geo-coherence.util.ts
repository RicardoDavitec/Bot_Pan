/** S2.P5 (SUG-037): coerencia fisica do rastro por velocidade implicita entre pontos consecutivos. */

const EARTH_RADIUS_M = 6_371_000;

export type GeoPoint = { latitude: number; longitude: number };

export type CoherenceResult = { speedKmh: number | null; suspect: boolean };

export function maxTrackSpeedKmh(): number {
  const raw = Number(process.env.TRACK_MAX_SPEED_KMH);
  return Number.isFinite(raw) && raw > 0 ? raw : 200;
}

export function haversineM(a: GeoPoint, b: GeoPoint): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Nunca descarta o ponto: so sinaliza. Dado degradado > dado ausente. */
export function assessCoherence(
  previous: (GeoPoint & { capturedAt: Date | string | null }) | null,
  next: GeoPoint & { capturedAt: Date },
  limitKmh = maxTrackSpeedKmh(),
): CoherenceResult {
  if (!previous || previous.capturedAt == null) return { speedKmh: null, suspect: false };
  const prevMs = new Date(previous.capturedAt).getTime();
  if (!Number.isFinite(prevMs)) return { speedKmh: null, suspect: false };
  const dtS = Math.max(1, (next.capturedAt.getTime() - prevMs) / 1000);
  const speedKmh = (haversineM(previous, next) / dtS) * 3.6;
  return { speedKmh: Math.round(speedKmh), suspect: speedKmh > limitKmh };
}
