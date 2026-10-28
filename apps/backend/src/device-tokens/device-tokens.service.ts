import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeviceTokenDto } from './dto';

const deviceTokenSelect = {
  id: true,
  userId: true,
  deviceId: true,
  platform: true,
  token: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class DeviceTokensService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateDeviceTokenDto) {
    const deviceId = await this.resolveDeviceId(userId, dto);

    // O mesmo aparelho nao pode continuar inscrito em outra conta: o alarme voltaria
    // para quem acabou de disparar (modo camuflado).
    await this.prisma.deviceToken.deleteMany({
      where: { token: dto.token, userId: { not: userId } },
    });

    const token = await this.prisma.deviceToken.upsert({
      where: { userId_token: { userId, token: dto.token } },
      update: { platform: dto.platform, deviceId },
      create: { userId, deviceId, platform: dto.platform, token: dto.token },
      select: deviceTokenSelect,
    });
    await this.removeStaleTokens(userId, dto.platform, dto.token);
    return token;
  }

  /** Tokens Expo invalidam ao trocar projectId/FCM; um token ativo por plataforma evita push morto. */
  private async removeStaleTokens(userId: string, platform: string, activeToken: string) {
    await this.prisma.deviceToken.deleteMany({
      where: { userId, platform, token: { not: activeToken } },
    });
  }

  async findAll(userId: string) {
    return this.prisma.deviceToken.findMany({
      where: { userId },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      select: deviceTokenSelect,
    });
  }

  async remove(userId: string, id: string) {
    const token = await this.prisma.deviceToken.findFirst({ where: { id, userId } });

    if (!token) {
      throw new NotFoundException('Device token não encontrado');
    }

    await this.prisma.deviceToken.delete({ where: { id } });

    return { message: 'Device token removido com sucesso' };
  }

  private async resolveDeviceId(userId: string, dto: CreateDeviceTokenDto) {
    if (!dto.deviceIdentifier) {
      return null;
    }

    const now = new Date();
    const device = await this.prisma.device.upsert({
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
        lastSeenAt: now,
      },
      create: {
        userId,
        deviceIdentifier: dto.deviceIdentifier,
        platform: dto.platform,
        appVersion: dto.appVersion,
        deviceName: dto.deviceName,
        active: true,
        lastSeenAt: now,
      },
      select: { id: true },
    });

    return device.id;
  }
}
