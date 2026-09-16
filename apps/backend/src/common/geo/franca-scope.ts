/** Centro canônico CRU Franca/SP — ver ESCOPO_GEOGRAFICO_FRANCA.md */
export const FRANCA_CENTER = { lat: -20.5386, lng: -47.4008 };

export const SAMU_SERVICE_RADIUS_KM = 110;

const EARTH_RADIUS_M = 6371000;

export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

export function distanceKmFromFrancaCenter(lat: number, lng: number): number {
  return distanceMeters(FRANCA_CENTER.lat, FRANCA_CENTER.lng, lat, lng) / 1000;
}

export function isWithinServiceRadius(lat: number, lng: number, radiusKm = SAMU_SERVICE_RADIUS_KM): boolean {
  return distanceKmFromFrancaCenter(lat, lng) <= radiusKm;
}

export function serviceRadiusValidationMessage(lat: number, lng: number): string | null {
  const km = distanceKmFromFrancaCenter(lat, lng);
  if (km <= SAMU_SERVICE_RADIUS_KM) return null;
  return `Coordenadas fora do raio de ${SAMU_SERVICE_RADIUS_KM} km de Franca (${km.toFixed(1)} km).`;
}
