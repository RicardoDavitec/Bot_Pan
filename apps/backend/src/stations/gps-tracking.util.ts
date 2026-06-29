export type GeoPoint = { latitude: number; longitude: number };

const EARTH_RADIUS_M = 6_371_000;

export function haversineDistanceMeters(a: GeoPoint, b: GeoPoint): number {
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const dLat = lat2 - lat1;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function buildRoadsPathParam(points: GeoPoint[]): string {
  return points.map((point) => `${point.latitude},${point.longitude}`).join('|');
}
