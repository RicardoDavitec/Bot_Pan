import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SyncDeviceDto } from './dto';

const deviceSelect = {
  id: true,
  userId: true,
  deviceIdentifier: true,
  platform: true,
  appVersion: true,
  deviceName: true,
  active: true,
  audioPermissionStatus: true,
  locationPermissionStatus: true,
  camouflageEnabled: true,
  panicModeEnabled: true,
  healthModeEnabled: true,
  healthRiskProfile: true,
  lastSeenAt: true,
  lastConfigSyncAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class DevicesService {
  constructor(private readonly prisma: PrismaService) {}

  async sync(userId: string, dto: SyncDeviceDto) {
    const now = new Date();

    return this.prisma.device.upsert({
      where: {
        userId_deviceIdentifier: {
          userId,
          deviceIdentifier: dto.deviceIdentifier,
        },
      },
      update: {
        platform: dto.platform,
        appVersion: dto.appVersion,
        deviceName: dto.deviceName,
        active: true,
        audioPermissionStatus: dto.audioPermissionStatus,
        locationPermissionStatus: dto.locationPermissionStatus,
        camouflageEnabled: dto.camouflageEnabled,
        panicModeEnabled: dto.panicModeEnabled,
        healthModeEnabled: dto.healthModeEnabled,
        healthRiskProfile: dto.healthRiskProfile,
        lastSeenAt: now,
        lastConfigSyncAt: now,
      },
      create: {
        userId,
        deviceIdentifier: dto.deviceIdentifier,
        platform: dto.platform,
        appVersion: dto.appVersion,
        deviceName: dto.deviceName,
        active: true,
        audioPermissionStatus: dto.audioPermissionStatus,
        locationPermissionStatus: dto.locationPermissionStatus,
        camouflageEnabled: dto.camouflageEnabled ?? false,
        panicModeEnabled: dto.panicModeEnabled ?? true,
        healthModeEnabled: dto.healthModeEnabled ?? false,
        healthRiskProfile: dto.healthRiskProfile,
        lastSeenAt: now,
        lastConfigSyncAt: now,
      },
      select: deviceSelect,
    });
  }

  async findAll(userId: string) {
    return this.prisma.device.findMany({
      where: { userId, active: true },
      orderBy: [{ active: 'desc' }, { lastSeenAt: 'desc' }],
      select: deviceSelect,
    });
  }

  async remove(userId: string, deviceId: string) {
    const device = await this.prisma.device.findFirst({
      where: { id: deviceId, userId },
      select: { id: true },
    });

    if (!device) {
      throw new NotFoundException('Dispositivo não encontrado');
    }

    const updated = await this.prisma.device.update({
      where: { id: deviceId },
      data: {
        active: false,
        signinTokenHash: null,
        signinTokenExpiresAt: null,
      },
      select: deviceSelect,
    });

    await this.prisma.deviceToken.updateMany({
      where: { deviceId },
      data: { deviceId: null },
    });

    return {
      message: 'Dispositivo removido com sucesso',
      device: updated,
    };
  }
}
