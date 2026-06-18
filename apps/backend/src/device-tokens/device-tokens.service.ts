import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDeviceTokenDto } from './dto';

const deviceTokenSelect = {
  id: true,
  ownerType: true,
  ownerId: true,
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
    const ownership = await this.resolveOwnership(userId, dto.ownerType, dto.ownerId);
    const deviceId = await this.resolveDeviceId(userId, ownership.ownerType, dto);

    const existing = await this.prisma.deviceToken.findFirst({
      where: {
        ownerType: ownership.ownerType,
        ownerId: ownership.ownerId,
        token: dto.token,
      },
      select: deviceTokenSelect,
    });

    if (existing) {
      const updated = await this.prisma.deviceToken.update({
        where: { id: existing.id },
        data: {
          platform: dto.platform,
          deviceId,
        },
        select: deviceTokenSelect,
      });
      await this.removeStaleTokensForOwner(
        ownership.ownerType,
        ownership.ownerId,
        dto.platform,
        dto.token,
      );
      return updated;
    }

    const created = await this.prisma.deviceToken.create({
      data: {
        ownerType: ownership.ownerType,
        ownerId: ownership.ownerId,
        deviceId,
        platform: dto.platform,
        token: dto.token,
      },
      select: deviceTokenSelect,
    });
    await this.removeStaleTokensForOwner(
      ownership.ownerType,
      ownership.ownerId,
      dto.platform,
      dto.token,
    );
    return created;
  }

  /** Tokens Expo invalidam ao trocar projectId/FCM; um token ativo por plataforma evita push morto. */
  private async removeStaleTokensForOwner(
    ownerType: string,
    ownerId: string,
    platform: string,
    activeToken: string,
  ) {
    await this.prisma.deviceToken.deleteMany({
      where: {
        ownerType,
        ownerId,
        platform,
        token: { not: activeToken },
      },
    });
  }

  async findAll(userId: string) {
    const contactIds = await this.listOwnedContactIds(userId);

    return this.prisma.deviceToken.findMany({
      where: {
        OR: [
          { ownerType: 'USER', ownerId: userId },
          { ownerType: 'CONTACT', ownerId: { in: contactIds } },
        ],
      },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      select: deviceTokenSelect,
    });
  }

  async remove(userId: string, id: string) {
    const contactIds = await this.listOwnedContactIds(userId);

    const token = await this.prisma.deviceToken.findFirst({
      where: {
        id,
        OR: [
          { ownerType: 'USER', ownerId: userId },
          { ownerType: 'CONTACT', ownerId: { in: contactIds } },
        ],
      },
    });

    if (!token) {
      throw new NotFoundException('Device token não encontrado');
    }

    await this.prisma.deviceToken.delete({ where: { id } });

    return { message: 'Device token removido com sucesso' };
  }

  private async resolveOwnership(
    userId: string,
    ownerType?: string,
    ownerId?: string,
  ) {
    if (!ownerType || ownerType === 'USER') {
      return {
        ownerType: 'USER',
        ownerId: userId,
      };
    }

    if (!ownerId) {
      throw new BadRequestException('ownerId é obrigatório para ownerType CONTACT');
    }

    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        id: ownerId,
        userId,
      },
    });

    if (!contact) {
      throw new BadRequestException('Contato informado não pertence ao usuário autenticado');
    }

    return {
      ownerType: 'CONTACT',
      ownerId,
    };
  }

  private async resolveDeviceId(
    userId: string,
    ownerType: string,
    dto: CreateDeviceTokenDto,
  ) {
    if (ownerType !== 'USER' || !dto.deviceIdentifier) {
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

  private async listOwnedContactIds(userId: string) {
    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId },
      select: { id: true },
    });

    return contacts.map((contact) => contact.id);
  }
}