export type LocationTrailPoint = {
  latitude: number;
  longitude: number;
  capturedAt?: string;
  /** S2.P5 (SUG-037): velocidade implicita acima do limite; gravado, mas fora da linha do mapa. */
  suspect?: boolean;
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
        ...(point.suspect === true ? { suspect: true } : {}),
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

export type GoogleMapsPathPoint = { lat: number; lng: number };

/** Converte trilha bruta (evento ou estacao) em path seguro para Polyline do Google Maps. */
export function toGoogleMapsPath(value: unknown): GoogleMapsPathPoint[] {
  return normalizeLocationTrail(value)
    .filter((point) => !point.suspect)
    .map((point) => ({
      lat: point.latitude,
      lng: point.longitude,
    }));
}

export function countSuspectPoints(value: unknown): number {
  return normalizeLocationTrail(value).filter((point) => point.suspect).length;
}

export function isValidGoogleMapsPath(path: GoogleMapsPathPoint[]): boolean {
  return (
    path.length >= 2 &&
    path.every((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng))
  );
}
