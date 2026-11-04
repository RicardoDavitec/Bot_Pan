import { PWA_FALLBACK_GEO, type GeoFix } from './pwa-panic-types';

/**
 * GPS best-effort (S2.P2). Negado/timeout → fallback + aviso; nunca bloqueia disparo.
 */
export async function getBestEffortPosition(timeoutMs = 8000): Promise<GeoFix> {
  const capturedAt = new Date().toISOString();

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      ...PWA_FALLBACK_GEO,
      capturedAt,
      source: 'fallback',
      warning: 'Geolocalização indisponível neste navegador. Enviando posição aproximada.',
    };
  }

  try {
    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 15_000,
      });
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracyM: Math.max(0, pos.coords.accuracy ?? 0),
      capturedAt: new Date(pos.timestamp).toISOString(),
      source: 'gps',
    };
  } catch {
    return {
      ...PWA_FALLBACK_GEO,
      capturedAt,
      source: 'fallback',
      warning: 'Sem permissão ou timeout de GPS. Alerta segue com posição aproximada.',
    };
  }
}
