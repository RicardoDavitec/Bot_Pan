import { LiveEvent } from '../pages/admin/live-events-types';

export type DisplayLiveEvent = LiveEvent & {
  occurrenceCount: number;
  representativeId: string;
  groupedEventIds: string[];
};

const LOCATION_TOLERANCE_M = 100;

function haversineMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * r * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function hasCoordinates(event: LiveEvent) {
  return Number.isFinite(event.latitude) && Number.isFinite(event.longitude);
}

function locationsMatch(a: LiveEvent, b: LiveEvent) {
  if (hasCoordinates(a) && hasCoordinates(b)) {
    return (
      haversineMeters(
        { latitude: a.latitude as number, longitude: a.longitude as number },
        { latitude: b.latitude as number, longitude: b.longitude as number },
      ) <= LOCATION_TOLERANCE_M
    );
  }

  if (a.addressCity && b.addressCity) {
    return (
      a.addressCity === b.addressCity &&
      (a.addressState ?? '') === (b.addressState ?? '')
    );
  }

  return false;
}

function isActiveIncidentStatus(status: string) {
  return status === 'OPEN' || status === 'ACKNOWLEDGED';
}

function occurrenceWeight(event: LiveEvent) {
  return (event.subEvent ?? 0) + 1;
}

function toDisplayEvent(event: LiveEvent): DisplayLiveEvent {
  return {
    ...event,
    id: event.id,
    representativeId: event.id,
    occurrenceCount: occurrenceWeight(event),
    groupedEventIds: [event.id],
  };
}

function mergeIntoCluster(cluster: DisplayLiveEvent, event: LiveEvent) {
  cluster.occurrenceCount += occurrenceWeight(event);
  cluster.groupedEventIds.push(event.id);
  cluster.representativeId = event.id;
  cluster.id = event.id;
  cluster.subEvent = Math.max(cluster.subEvent ?? 0, event.subEvent ?? 0);
  cluster.status = event.status;
  cluster.latitude = event.latitude;
  cluster.longitude = event.longitude;
  cluster.addressCity = event.addressCity;
  cluster.addressState = event.addressState;
  cluster.audioUrl = event.audioUrl ?? cluster.audioUrl;
  cluster.locationTrail = event.locationTrail ?? cluster.locationTrail;
  cluster.createdAt = event.createdAt;
  cluster.capturedAt = event.capturedAt;
  cluster.clockSkewS = event.clockSkewS ?? cluster.clockSkewS;
  cluster.firstViewedAt = event.firstViewedAt ?? cluster.firstViewedAt;
  cluster.acknowledgedAt = event.acknowledgedAt ?? null;
}

export function groupLiveEvents(events: LiveEvent[]): DisplayLiveEvent[] {
  const sorted = [...events].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const clusters: DisplayLiveEvent[] = [];

  for (const event of sorted) {
    const cluster = clusters.find(
      (candidate) =>
        candidate.userId === event.userId &&
        candidate.eventType === event.eventType &&
        locationsMatch(candidate, event) &&
        isActiveIncidentStatus(candidate.status),
    );

    if (cluster) {
      mergeIntoCluster(cluster, event);
      continue;
    }

    clusters.push(toDisplayEvent(event));
  }

  return clusters.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
