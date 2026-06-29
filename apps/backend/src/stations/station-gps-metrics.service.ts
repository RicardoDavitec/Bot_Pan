import { Injectable } from '@nestjs/common';
import {
  StationGeofenceKind,
  StationMobilityState,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { extractGpsTrackingConfig } from '../admin/app-settings.types';
import { ConfigAdminService } from '../admin/config.service';
import { PrismaService } from '../prisma/prisma.service';
import { haversineDistanceMeters, type GeoPoint } from './gps-tracking.util';

type StationBases = {
  id: string;
  garageLatitude: number | null;
  garageLongitude: number | null;
  operationalLatitude: number | null;
  operationalLongitude: number | null;
  mobilityState: StationMobilityState | null;
};

function inGeofence(point: GeoPoint, center: GeoPoint, radiusM: number): boolean {
  return haversineDistanceMeters(point, center) <= radiusM;
}

@Injectable()
export class StationGpsMetricsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigAdminService,
  ) {}

  async processPosition(
    stationId: string,
    point: GeoPoint & { capturedAt: Date },
  ): Promise<void> {
    const station = await this.prisma.station.findUnique({
      where: { id: stationId },
      select: {
        id: true,
        garageLatitude: true,
        garageLongitude: true,
        operationalLatitude: true,
        operationalLongitude: true,
        mobilityState: true,
      },
    });

    if (!station) return;

    await this.processGeofenceAndTrips(station, point);
    await this.processServiceStops(stationId, point);
  }

  private async processGeofenceAndTrips(
    station: StationBases,
    point: GeoPoint & { capturedAt: Date },
  ) {
    const config = extractGpsTrackingConfig(this.configService.read());
    const radius = config.gpsGeofenceRadiusMeters;

    const inGarage =
      hasCenter(station.garageLatitude, station.garageLongitude) &&
      inGeofence(
        point,
        { latitude: station.garageLatitude as number, longitude: station.garageLongitude as number },
        radius,
      );

    const inOperational =
      hasCenter(station.operationalLatitude, station.operationalLongitude) &&
      inGeofence(
        point,
        {
          latitude: station.operationalLatitude as number,
          longitude: station.operationalLongitude as number,
        },
        radius,
      );

    const nextState = resolveMobilityState(inGarage, inOperational);
    const prevState = station.mobilityState;

    const transitions: StationGeofenceKind[] = [];
    if (prevState !== nextState) {
      if (wasInGarage(prevState) && !inGarage) transitions.push(StationGeofenceKind.EXIT_GARAGE);
      if (!wasInGarage(prevState) && inGarage) transitions.push(StationGeofenceKind.ENTER_GARAGE);
      if (wasInOperational(prevState) && !inOperational) {
        transitions.push(StationGeofenceKind.EXIT_OPERATIONAL);
      }
      if (!wasInOperational(prevState) && inOperational) {
        transitions.push(StationGeofenceKind.ENTER_OPERATIONAL);
      }
    }

    if (transitions.length === 0 && prevState === nextState) return;

    for (const kind of transitions) {
      await this.prisma.stationGeofenceEvent.create({
        data: {
          id: randomUUID(),
          stationId: station.id,
          kind,
          latitude: point.latitude,
          longitude: point.longitude,
          occurredAt: point.capturedAt,
        },
      });
    }

    if (transitions.includes(StationGeofenceKind.EXIT_GARAGE)) {
      await this.prisma.stationTrip.create({
        data: {
          id: randomUUID(),
          stationId: station.id,
          startedAt: point.capturedAt,
        },
      });
    }

    if (transitions.includes(StationGeofenceKind.ENTER_GARAGE)) {
      const openTrip = await this.prisma.stationTrip.findFirst({
        where: { stationId: station.id, endedAt: null },
        orderBy: { startedAt: 'desc' },
      });
      if (openTrip) {
        const distanceMeters = await this.sumTripDistance(station.id, openTrip.startedAt, point.capturedAt);
        const durationSeconds = Math.max(
          0,
          Math.floor((point.capturedAt.getTime() - openTrip.startedAt.getTime()) / 1000),
        );
        await this.prisma.stationTrip.update({
          where: { id: openTrip.id },
          data: { endedAt: point.capturedAt, distanceMeters, durationSeconds },
        });
      }
    }

    if (nextState !== prevState) {
      await this.prisma.station.update({
        where: { id: station.id },
        data: { mobilityState: nextState },
      });
    }
  }

  private async processServiceStops(stationId: string, point: GeoPoint & { capturedAt: Date }) {
    const config = extractGpsTrackingConfig(this.configService.read());
    const minDuration = config.gpsStopMinDurationSeconds;
    const clusterRadius = Math.max(config.gpsMinDistanceMeters, 30);

    const positions = await this.prisma.stationPosition.findMany({
      where: { stationId },
      orderBy: { capturedAt: 'desc' },
      take: 40,
      select: { latitude: true, longitude: true, capturedAt: true },
    });

    if (positions.length < 2) return;

    const ordered = positions.slice().reverse();
    const clusters = buildStopClusters(ordered, clusterRadius);
    const qualified = clusters.filter(
      (cluster) =>
        (cluster.end.getTime() - cluster.start.getTime()) / 1000 >= minDuration,
    );

    if (qualified.length === 0) return;

    const latest = qualified[qualified.length - 1];
    const overlap = await this.prisma.stationServiceStop.findFirst({
      where: {
        stationId,
        startedAt: { lte: latest.end },
        endedAt: { gte: latest.start },
      },
    });
    if (overlap) return;

    const openTrip = await this.prisma.stationTrip.findFirst({
      where: { stationId, endedAt: null },
      orderBy: { startedAt: 'desc' },
      select: { id: true },
    });

    const durationSeconds = Math.floor((latest.end.getTime() - latest.start.getTime()) / 1000);
    await this.prisma.stationServiceStop.create({
      data: {
        id: randomUUID(),
        stationId,
        tripId: openTrip?.id ?? null,
        startedAt: latest.start,
        endedAt: latest.end,
        latitude: latest.centroid.latitude,
        longitude: latest.centroid.longitude,
        durationSeconds,
      },
    });
  }

  private async sumTripDistance(stationId: string, from: Date, to: Date): Promise<number> {
    const positions = await this.prisma.stationPosition.findMany({
      where: {
        stationId,
        capturedAt: { gte: from, lte: to },
      },
      orderBy: { capturedAt: 'asc' },
      select: { latitude: true, longitude: true },
    });

    let total = 0;
    for (let i = 1; i < positions.length; i += 1) {
      total += haversineDistanceMeters(positions[i - 1], positions[i]);
    }
    return Math.round(total);
  }
}

function hasCenter(lat: number | null, lng: number | null) {
  return Number.isFinite(lat) && Number.isFinite(lng);
}

function wasInGarage(state: StationMobilityState | null) {
  return state === StationMobilityState.IN_GARAGE;
}

function wasInOperational(state: StationMobilityState | null) {
  return state === StationMobilityState.AT_OPERATIONAL_BASE;
}

function resolveMobilityState(inGarage: boolean, inOperational: boolean): StationMobilityState {
  if (inGarage) return StationMobilityState.IN_GARAGE;
  if (inOperational) return StationMobilityState.AT_OPERATIONAL_BASE;
  return StationMobilityState.ON_MISSION;
}

type PositionRow = { latitude: number; longitude: number; capturedAt: Date };

function buildStopClusters(positions: PositionRow[], radiusM: number) {
  const clusters: Array<{
    start: Date;
    end: Date;
    centroid: GeoPoint;
  }> = [];

  let clusterStart = 0;
  for (let i = 1; i < positions.length; i += 1) {
    const anchor = positions[clusterStart];
    const current = positions[i];
    const moved = haversineDistanceMeters(anchor, current);
    if (moved > radiusM) {
      clusters.push(clusterFromRange(positions, clusterStart, i - 1));
      clusterStart = i;
    }
  }
  clusters.push(clusterFromRange(positions, clusterStart, positions.length - 1));
  return clusters;
}

function clusterFromRange(positions: PositionRow[], start: number, end: number) {
  const slice = positions.slice(start, end + 1);
  const latitude = slice.reduce((sum, row) => sum + row.latitude, 0) / slice.length;
  const longitude = slice.reduce((sum, row) => sum + row.longitude, 0) / slice.length;
  return {
    start: slice[0].capturedAt,
    end: slice[slice.length - 1].capturedAt,
    centroid: { latitude, longitude },
  };
}
