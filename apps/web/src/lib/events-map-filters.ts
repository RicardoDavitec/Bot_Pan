import type { LiveMapStation } from './station-map-icons';

export type EventFilter = 'ALL' | 'PANIC' | 'HEALTH';

export type TrailVisibility = {
  healthStations: boolean;
  panicStations: boolean;
  users: boolean;
};

export type StationVisibility = {
  showAtOperationalBase: boolean;
  showInGarage: boolean;
};

export const DEFAULT_TRAIL_VISIBILITY: TrailVisibility = {
  healthStations: true,
  panicStations: true,
  users: true,
};

export const DEFAULT_STATION_VISIBILITY: StationVisibility = {
  showAtOperationalBase: true,
  showInGarage: true,
};

export function trailsAllEnabled(trails: TrailVisibility) {
  return trails.healthStations && trails.panicStations && trails.users;
}

export function filterMapStations(
  stations: LiveMapStation[],
  eventFilter: EventFilter,
  visibility: StationVisibility,
): LiveMapStation[] {
  return stations.filter((station) => {
    if (station.kind !== 'MOBILE') return false;

    if (eventFilter === 'PANIC' && station.service !== 'PANIC') return false;
    if (eventFilter === 'HEALTH' && station.service !== 'HEALTH') return false;
    if (eventFilter === 'ALL' && station.service !== 'PANIC' && station.service !== 'HEALTH') {
      return false;
    }

    if (!visibility.showInGarage && station.mobilityState === 'IN_GARAGE') return false;
    if (!visibility.showAtOperationalBase && station.mobilityState === 'AT_OPERATIONAL_BASE') {
      return false;
    }

    return true;
  });
}

export function shouldShowUserTrail(
  eventType: string,
  trails: TrailVisibility,
): boolean {
  return trails.users;
}

export function shouldShowStationTrail(
  station: LiveMapStation,
  trails: TrailVisibility,
): boolean {
  if (station.service === 'HEALTH') return trails.healthStations;
  if (station.service === 'PANIC') return trails.panicStations;
  return trails.panicStations || trails.healthStations;
}
