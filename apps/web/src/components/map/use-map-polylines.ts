import { useEffect, useMemo } from 'react';
import { type GoogleMapsPathPoint, isValidGoogleMapsPath } from '../../lib/location-trail';

export type MapTrailOverlay = {
  id: string;
  path: GoogleMapsPathPoint[];
  strokeColor: string;
  strokeOpacity?: number;
  zIndex?: number;
};

function trailSignature(trails: MapTrailOverlay[]) {
  return trails
    .map(
      (trail) =>
        `${trail.id}:${trail.path.map((point) => `${point.lat},${point.lng}`).join(';')}:${trail.strokeColor}`,
    )
    .join('|');
}

/** Desenha trilhas com google.maps.Polyline nativo (evita crash do PolylineF em updates). */
export function useMapPolylines(map: google.maps.Map | null, trails: MapTrailOverlay[]) {
  const signature = useMemo(() => trailSignature(trails), [trails]);

  useEffect(() => {
    if (!map) return undefined;

    const polylines = trails
      .filter((trail) => isValidGoogleMapsPath(trail.path))
      .map(
        (trail) =>
          new google.maps.Polyline({
            path: trail.path,
            strokeColor: trail.strokeColor,
            strokeOpacity: trail.strokeOpacity ?? 0.9,
            strokeWeight: 3,
            geodesic: true,
            zIndex: trail.zIndex ?? 1,
            map,
          }),
      );

    return () => {
      polylines.forEach((line) => line.setMap(null));
    };
  }, [map, signature, trails]);
}