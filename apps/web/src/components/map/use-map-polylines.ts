import { useEffect, useMemo } from 'react';
import { type GoogleMapsPathPoint, isValidGoogleMapsPath } from '../../lib/location-trail';

export type MapTrailOverlay = {
  id: string;
  path: GoogleMapsPathPoint[];
  strokeColor: string;
  strokeOpacity?: number;
  strokeWeight?: number;
  /** Linha tracejada (trilha de usuario em alerta). */
  dashed?: boolean;
  zIndex?: number;
};

function trailSignature(trails: MapTrailOverlay[]) {
  return trails
    .map(
      (trail) =>
        `${trail.id}:${trail.path.map((point) => `${point.lat},${point.lng}`).join(';')}:${trail.strokeColor}:${trail.dashed ? 'd' : 's'}`,
    )
    .join('|');
}

function buildPolylineOptions(trail: MapTrailOverlay, map: google.maps.Map) {
  const base: google.maps.PolylineOptions = {
    path: trail.path,
    strokeColor: trail.strokeColor,
    strokeOpacity: trail.strokeOpacity ?? 0.9,
    strokeWeight: trail.strokeWeight ?? 3,
    geodesic: true,
    zIndex: trail.zIndex ?? 1,
    map,
  };

  if (trail.dashed) {
    base.icons = [
      {
        icon: {
          path: 'M 0,-1 0,1',
          strokeOpacity: 1,
          scale: 3,
        },
        offset: '0',
        repeat: '16px',
      },
    ];
    base.strokeOpacity = 0;
  }

  return base;
}

/** Desenha trilhas com google.maps.Polyline nativo (evita crash do PolylineF em updates). */
export function useMapPolylines(map: google.maps.Map | null, trails: MapTrailOverlay[]) {
  const signature = useMemo(() => trailSignature(trails), [trails]);

  useEffect(() => {
    if (!map) return undefined;

    const polylines = trails
      .filter((trail) => isValidGoogleMapsPath(trail.path))
      .map((trail) => new google.maps.Polyline(buildPolylineOptions(trail, map)));

    return () => {
      polylines.forEach((line) => line.setMap(null));
    };
  }, [map, signature, trails]);
}
