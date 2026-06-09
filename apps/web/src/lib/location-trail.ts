export type LocationTrailPoint = {
  latitude: number;
  longitude: number;
  capturedAt?: string;
};

function isTrailPoint(value: unknown): value is LocationTrailPoint {
  if (!value || typeof value !== 'object') return false;
  const point = value as Record<string, unknown>;
  return Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude));
}

/** Garante array valido para o mapa, mesmo quando o backend/SSE envia JSON inconsistente. */
export function normalizeLocationTrail(value: unknown): LocationTrailPoint[] {
  if (value == null) return [];

  let candidate: unknown = value;

  if (typeof candidate === 'string') {
    try {
      candidate = JSON.parse(candidate);
    } catch {
      return [];
    }
  }

  if (Array.isArray(candidate)) {
    return candidate
      .filter(isTrailPoint)
      .map((point) => ({
        latitude: Number(point.latitude),
        longitude: Number(point.longitude),
        capturedAt: point.capturedAt,
      }));
  }

  if (isTrailPoint(candidate)) {
    return [
      {
        latitude: Number(candidate.latitude),
        longitude: Number(candidate.longitude),
        capturedAt: candidate.capturedAt,
      },
    ];
  }

  return [];
}
