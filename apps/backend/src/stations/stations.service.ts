import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StationKind } from '@prisma/client';
import { extractGpsTrackingConfig } from '../admin/app-settings.types';
import { ConfigAdminService } from '../admin/config.service';
import { PrismaService } from '../prisma/prisma.service';
import { isValidBrazilPhone, normalizePhoneDigits } from '../common/phone.util';
import { CreateStationDto, ReportStationPositionDto, ReportStationPositionsBatchDto, UpdateStationDto } from './dto';
import { GoogleRoadsService } from './google-roads.service';
import { haversineDistanceMeters } from './gps-tracking.util';
import { StationGpsMetricsService } from './station-gps-metrics.service';
import { StationsStreamService } from './stations-stream.service';

const trackerUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  active: true,
} as const;

const stationInclude = {
  trackerUser: { select: trackerUserSelect },
} as const;

const POSITION_TRAIL_LIMIT = 30;
const POSITION_HISTORY_RETENTION = 500;

type StationRecord = Prisma.StationGetPayload<{ include: typeof stationInclude }>;

function hasCoordinates(latitude: number | null | undefined, longitude: number | null | undefined) {
  return Number.isFinite(latitude) && Number.isFinite(longitude);
}

function mapStation(station: StationRecord) {
  return {
    id: station.id,
    name: station.name,
    kind: station.kind,
    service: station.service,
    description: station.description,
    contactName: station.contactName,
    contactPhone: station.contactPhone,
    contactEmail: station.contactEmail,
    scheduleNotes: station.scheduleNotes,
    latitude: station.latitude,
    longitude: station.longitude,
    accuracyM: station.accuracyM,
    garageLatitude: station.garageLatitude,
    garageLongitude: station.garageLongitude,
    operationalLatitude: station.operationalLatitude,
    operationalLongitude: station.operationalLongitude,
    mobilityState: station.mobilityState,
    active: station.active,
    trackerUserId: station.trackerUserId,
    trackerUser: station.trackerUser,
    lastPositionAt: station.lastPositionAt,
    createdAt: station.createdAt,
    updatedAt: station.updatedAt,
  };
}

@Injectable()
export class StationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigAdminService,
    private readonly googleRoadsService: GoogleRoadsService,
    private readonly gpsMetricsService: StationGpsMetricsService,
    private readonly stationsStream: StationsStreamService,
  ) {}

  getTrackingConfig() {
    return extractGpsTrackingConfig(this.configService.read());
  }

  async findAll() {
    const stations = await this.prisma.station.findMany({
      include: stationInclude,
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
    });
    return stations.map(mapStation);
  }

  async findMap() {
    const stations = await this.prisma.station.findMany({
      where: {
        active: true,
        latitude: { not: null },
        longitude: { not: null },
      },
      include: stationInclude,
      orderBy: { name: 'asc' },
    });

    const mobileIds = stations.filter((s) => s.kind === StationKind.MOBILE).map((s) => s.id);
    const trailsByStation = new Map<string, { latitude: number; longitude: number; capturedAt: Date }[]>();

    if (mobileIds.length > 0) {
      const trailResults = await Promise.all(
        mobileIds.map((stationId) =>
          this.prisma.stationPosition.findMany({
            where: { stationId },
            orderBy: { capturedAt: 'desc' },
            take: POSITION_TRAIL_LIMIT,
            select: {
              stationId: true,
              latitude: true,
              longitude: true,
              capturedAt: true,
            },
          }),
        ),
      );

      for (const positions of trailResults) {
        for (const position of positions) {
          const current = trailsByStation.get(position.stationId) ?? [];
          current.push(position);
          trailsByStation.set(position.stationId, current);
        }
      }
    }

    const mapped = stations.map((station) => {
      const rawTrail = (trailsByStation.get(station.id) ?? [])
        .slice()
        .reverse()
        .map((point) => ({
          latitude: point.latitude,
          longitude: point.longitude,
          capturedAt: point.capturedAt,
        }));

      return {
        ...mapStation(station),
        positionTrail: rawTrail,
      };
    });

    const snapped = await this.applySnapToRoadsForMap(
      mapped.map((station) => ({
        kind: station.kind as StationKind,
        latitude: station.latitude,
        longitude: station.longitude,
        positionTrail: station.positionTrail ?? [],
      })),
    );

    return mapped.map((station, index) => ({
      ...station,
      latitude: snapped[index]?.latitude ?? station.latitude,
      longitude: snapped[index]?.longitude ?? station.longitude,
      positionTrail: snapped[index]?.positionTrail ?? station.positionTrail,
    }));
  }

  private async applySnapToRoadsForMap(
    stations: Array<{
      kind: StationKind;
      latitude: number | null;
      longitude: number | null;
      positionTrail: Array<{ latitude: number; longitude: number; capturedAt: Date }>;
    }>,
  ) {
    const gpsConfig = this.getTrackingConfig();
    if (!gpsConfig.gpsSnapToRoadsEnabled || !this.googleRoadsService.isConfigured()) {
      return stations;
    }

    return Promise.all(
      stations.map(async (station) => {
        if (station.kind !== StationKind.MOBILE || station.positionTrail.length === 0) {
          return station;
        }

        const snappedTrail = await this.googleRoadsService.snapToRoads(
          station.positionTrail.map((point) => ({
            latitude: point.latitude,
            longitude: point.longitude,
          })),
          { interpolate: true },
        );

        const lastSnapped = snappedTrail[snappedTrail.length - 1];
        return {
          ...station,
          latitude: lastSnapped?.latitude ?? station.latitude,
          longitude: lastSnapped?.longitude ?? station.longitude,
          positionTrail: snappedTrail.map((point, index) => ({
            latitude: point.latitude,
            longitude: point.longitude,
            capturedAt:
              station.positionTrail[Math.min(index, station.positionTrail.length - 1)]?.capturedAt ??
              new Date(),
          })),
        };
      }),
    );
  }

  async findTrackerStation(userId: string) {
    const station = await this.prisma.station.findFirst({
      where: {
        trackerUserId: userId,
        active: true,
        kind: StationKind.MOBILE,
      },
      include: stationInclude,
    });

    if (!station) {
      throw new NotFoundException('Nenhuma estacao movel vinculada a este usuario');
    }

    return mapStation(station);
  }

  async create(dto: CreateStationDto) {
    await this.validateStationPayload(dto, dto.kind);

    if (dto.trackerUserId) {
      await this.assertTrackerAvailable(dto.trackerUserId);
    }

    const station = await this.prisma.station.create({
      data: {
        name: dto.name.trim(),
        kind: dto.kind,
        service: dto.service ?? 'PANIC',
        description: dto.description?.trim() || null,
        contactName: dto.contactName?.trim() || null,
        contactPhone: this.normalizeOptionalPhone(dto.contactPhone),
        contactEmail: dto.contactEmail?.trim().toLowerCase() || null,
        scheduleNotes: dto.scheduleNotes?.trim() || null,
        latitude: dto.latitude ?? null,
        longitude: dto.longitude ?? null,
        garageLatitude: dto.garageLatitude ?? null,
        garageLongitude: dto.garageLongitude ?? null,
        operationalLatitude: dto.operationalLatitude ?? null,
        operationalLongitude: dto.operationalLongitude ?? null,
        active: dto.active ?? true,
        trackerUserId: dto.trackerUserId ?? null,
      },
      include: stationInclude,
    });

    return mapStation(station);
  }

  async update(id: string, dto: UpdateStationDto) {
    const existing = await this.prisma.station.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Estacao nao encontrada');
    }

    const nextKind = dto.kind ?? existing.kind;
    await this.validateStationPayload(
      {
        kind: nextKind,
        latitude: dto.latitude ?? existing.latitude ?? undefined,
        longitude: dto.longitude ?? existing.longitude ?? undefined,
        trackerUserId:
          dto.trackerUserId !== undefined ? dto.trackerUserId : existing.trackerUserId,
      },
      nextKind,
      id,
    );

    if (dto.trackerUserId) {
      await this.assertTrackerAvailable(dto.trackerUserId, id);
    }

    const station = await this.prisma.station.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.kind !== undefined ? { kind: dto.kind } : {}),
        ...(dto.service !== undefined ? { service: dto.service } : {}),
        ...(dto.description !== undefined ? { description: dto.description?.trim() || null } : {}),
        ...(dto.contactName !== undefined ? { contactName: dto.contactName?.trim() || null } : {}),
        ...(dto.contactPhone !== undefined
          ? { contactPhone: this.normalizeOptionalPhone(dto.contactPhone) }
          : {}),
        ...(dto.contactEmail !== undefined
          ? { contactEmail: dto.contactEmail?.trim().toLowerCase() || null }
          : {}),
        ...(dto.scheduleNotes !== undefined
          ? { scheduleNotes: dto.scheduleNotes?.trim() || null }
          : {}),
        ...(dto.latitude !== undefined ? { latitude: dto.latitude } : {}),
        ...(dto.longitude !== undefined ? { longitude: dto.longitude } : {}),
        ...(dto.garageLatitude !== undefined ? { garageLatitude: dto.garageLatitude } : {}),
        ...(dto.garageLongitude !== undefined ? { garageLongitude: dto.garageLongitude } : {}),
        ...(dto.operationalLatitude !== undefined ? { operationalLatitude: dto.operationalLatitude } : {}),
        ...(dto.operationalLongitude !== undefined ? { operationalLongitude: dto.operationalLongitude } : {}),
        ...(dto.active !== undefined ? { active: dto.active } : {}),
        ...(dto.trackerUserId !== undefined ? { trackerUserId: dto.trackerUserId } : {}),
      },
      include: stationInclude,
    });

    return mapStation(station);
  }

  async remove(id: string) {
    const existing = await this.prisma.station.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Estacao nao encontrada');
    }

    await this.prisma.station.delete({ where: { id } });
    return { ok: true };
  }

  async reportPositionForTracker(userId: string, dto: ReportStationPositionDto) {
    const station = await this.prisma.station.findFirst({
      where: {
        trackerUserId: userId,
        active: true,
        kind: StationKind.MOBILE,
      },
    });

    if (!station) {
      throw new NotFoundException('Nenhuma estacao movel vinculada a este usuario');
    }

    return this.persistPosition(station.id, dto);
  }

  async reportPositionsBatchForTracker(userId: string, dto: ReportStationPositionsBatchDto) {
    const station = await this.prisma.station.findFirst({
      where: {
        trackerUserId: userId,
        active: true,
        kind: StationKind.MOBILE,
      },
    });

    if (!station) {
      throw new NotFoundException('Nenhuma estacao movel vinculada a este usuario');
    }

    const sorted = [...dto.positions].sort((a, b) => {
      const aTime = a.capturedAt ? new Date(a.capturedAt).getTime() : 0;
      const bTime = b.capturedAt ? new Date(b.capturedAt).getTime() : 0;
      return aTime - bTime;
    });

    let last: ReturnType<typeof mapStation> | null = null;
    for (const position of sorted) {
      try {
        last = await this.persistPosition(station.id, position, { skipStream: true });
      } catch (error) {
        if (!(error instanceof BadRequestException)) {
          throw error;
        }
      }
    }

    if (last) {
      await this.emitStationMapUpdate(station.id);
    }

    return last ?? mapStation(await this.prisma.station.findUniqueOrThrow({ where: { id: station.id }, include: stationInclude }));
  }

  async reportPositionById(stationId: string, dto: ReportStationPositionDto) {
    const station = await this.prisma.station.findUnique({ where: { id: stationId } });
    if (!station) {
      throw new NotFoundException('Estacao nao encontrada');
    }
    if (!station.active) {
      throw new BadRequestException('Estacao inativa');
    }
    if (station.kind !== StationKind.MOBILE) {
      throw new BadRequestException('Somente estacoes moveis aceitam rastreio em tempo real');
    }

    return this.persistPosition(station.id, dto);
  }

  private async persistPosition(
    stationId: string,
    dto: ReportStationPositionDto,
    options?: { skipStream?: boolean },
  ) {
    const gpsConfig = this.getTrackingConfig();
    if (!gpsConfig.gpsTrackingEnabled) {
      throw new BadRequestException('Rastreio GPS desabilitado pelo administrador');
    }

    if (
      dto.accuracyM != null &&
      Number.isFinite(dto.accuracyM) &&
      dto.accuracyM > gpsConfig.gpsMaxAccuracyMeters
    ) {
      throw new BadRequestException(
        `Acuracia GPS (${Math.round(dto.accuracyM)}m) acima do limite (${gpsConfig.gpsMaxAccuracyMeters}m)`,
      );
    }

    const lastPosition = await this.prisma.stationPosition.findFirst({
      where: { stationId },
      orderBy: { capturedAt: 'desc' },
      select: { latitude: true, longitude: true },
    });

    if (lastPosition && gpsConfig.gpsMinDistanceMeters > 0) {
      const distance = haversineDistanceMeters(
        { latitude: lastPosition.latitude, longitude: lastPosition.longitude },
        { latitude: dto.latitude, longitude: dto.longitude },
      );
      if (distance < gpsConfig.gpsMinDistanceMeters) {
        throw new BadRequestException(
          `Deslocamento (${Math.round(distance)}m) abaixo do minimo (${gpsConfig.gpsMinDistanceMeters}m)`,
        );
      }
    }

    const capturedAt = dto.capturedAt ? new Date(dto.capturedAt) : new Date();
    if (Number.isNaN(capturedAt.getTime())) {
      throw new BadRequestException('capturedAt invalido');
    }

    const [station] = await this.prisma.$transaction([
      this.prisma.station.update({
        where: { id: stationId },
        data: {
          latitude: dto.latitude,
          longitude: dto.longitude,
          accuracyM: dto.accuracyM ?? null,
          lastPositionAt: capturedAt,
        },
        include: stationInclude,
      }),
      this.prisma.stationPosition.create({
        data: {
          stationId,
          latitude: dto.latitude,
          longitude: dto.longitude,
          accuracyM: dto.accuracyM ?? null,
          capturedAt,
        },
      }),
    ]);

    await this.prunePositionHistory(stationId);

    await this.gpsMetricsService.processPosition(stationId, {
      latitude: dto.latitude,
      longitude: dto.longitude,
      capturedAt,
    });

    if (!options?.skipStream) {
      await this.emitStationMapUpdate(stationId);
    }

    return mapStation(station);
  }

  private async emitStationMapUpdate(stationId: string) {
    const mapItems = await this.findMap();
    const item = mapItems.find((row) => row.id === stationId);
    if (!item || item.latitude == null || item.longitude == null) return;

    this.stationsStream.emit({
      id: item.id,
      name: item.name,
      kind: item.kind,
      service: item.service,
      latitude: item.latitude,
      longitude: item.longitude,
      accuracyM: item.accuracyM,
      lastPositionAt: item.lastPositionAt?.toISOString?.() ?? String(item.lastPositionAt ?? ''),
      positionTrail: (item.positionTrail ?? []).map((point) => ({
        latitude: point.latitude,
        longitude: point.longitude,
        capturedAt:
          point.capturedAt instanceof Date
            ? point.capturedAt.toISOString()
            : String(point.capturedAt),
      })),
    });
  }

  private async prunePositionHistory(stationId: string) {
    const stale = await this.prisma.stationPosition.findMany({
      where: { stationId },
      orderBy: { capturedAt: 'desc' },
      skip: POSITION_HISTORY_RETENTION,
      select: { id: true },
    });

    if (stale.length === 0) return;

    await this.prisma.stationPosition.deleteMany({
      where: { id: { in: stale.map((row) => row.id) } },
    });
  }

  private normalizeOptionalPhone(phone?: string | null) {
    if (!phone) return null;
    const digits = normalizePhoneDigits(phone);
    if (!digits) return null;
    if (!isValidBrazilPhone(digits)) {
      throw new BadRequestException('Telefone de contato invalido (10 ou 11 digitos com DDD)');
    }
    return digits;
  }

  private async validateStationPayload(
    payload: {
      kind: StationKind;
      latitude?: number | null;
      longitude?: number | null;
      trackerUserId?: string | null;
    },
    kind: StationKind,
    stationId?: string,
  ) {
    const latitude = payload.latitude ?? null;
    const longitude = payload.longitude ?? null;

    if (kind === StationKind.FIXED && !hasCoordinates(latitude, longitude)) {
      throw new BadRequestException('Estacao fixa exige latitude e longitude');
    }

    if (kind === StationKind.MOBILE && payload.trackerUserId) {
      await this.assertTrackerAvailable(payload.trackerUserId, stationId);
    }

    if (kind === StationKind.FIXED && payload.trackerUserId) {
      throw new BadRequestException('Estacao fixa nao aceita rastreador vinculado');
    }
  }

  private async assertTrackerAvailable(trackerUserId: string, stationId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: trackerUserId },
      select: { id: true, active: true, accountStatus: true },
    });

    if (!user || !user.active || user.accountStatus !== 'ACTIVE') {
      throw new BadRequestException('Usuario rastreador invalido ou inativo');
    }

    const existing = await this.prisma.station.findFirst({
      where: {
        trackerUserId,
        ...(stationId ? { id: { not: stationId } } : {}),
      },
      select: { id: true, name: true },
    });

    if (existing) {
      throw new ConflictException(
        `Usuario ja vinculado a estacao "${existing.name}". Remova o vinculo anterior primeiro.`,
      );
    }
  }
}
