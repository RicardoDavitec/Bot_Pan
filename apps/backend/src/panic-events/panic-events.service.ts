import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreatePanicEventDto } from './dto';

const panicEventSelect = {
  id: true,
  userId: true,
  createdAt: true,
  status: true,
  latitude: true,
  longitude: true,
  accuracyM: true,
  capturedAt: true,
  audioUrl: true,
  audioDurationS: true,
  addressStreet: true,
  addressNeighborhood: true,
  addressCity: true,
  addressState: true,
} as const;

@Injectable()
export class PanicEventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(userId: string, dto: CreatePanicEventDto, audioUrl?: string) {
    const panicEvent = await this.prisma.panicEvent.create({
      data: {
        userId,
        status: 'OPEN',
        latitude: dto.latitude,
        longitude: dto.longitude,
        accuracyM: dto.accuracyM,
        capturedAt: new Date(dto.capturedAt),
        audioUrl: audioUrl ?? dto.audioUrl,
        audioDurationS: dto.audioDurationS ?? 30,
        addressStreet: dto.addressStreet,
        addressNeighborhood: dto.addressNeighborhood,
        addressCity: dto.addressCity,
        addressState: dto.addressState,
      },
      select: panicEventSelect,
    });

    await this.auditService.create(userId, {
      action: 'panic_event_created',
      entityType: 'PanicEvent',
      entityId: panicEvent.id,
      metadata: {
        status: panicEvent.status,
        latitude: panicEvent.latitude,
        longitude: panicEvent.longitude,
      },
    });

    return panicEvent;
  }

  async findAll(userId: string) {
    return this.prisma.panicEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: panicEventSelect,
    });
  }

  async findOne(userId: string, id: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id, userId },
      select: panicEventSelect,
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    return panicEvent;
  }

  async close(userId: string, id: string) {
    await this.ensureOwnedEvent(userId, id);

    const panicEvent = await this.prisma.panicEvent.update({
      where: { id },
      data: { status: 'CLOSED' },
      select: panicEventSelect,
    });

    await this.auditService.create(userId, {
      action: 'panic_event_closed',
      entityType: 'PanicEvent',
      entityId: panicEvent.id,
      metadata: {
        status: panicEvent.status,
      },
    });

    return panicEvent;
  }

  private async ensureOwnedEvent(userId: string, id: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id, userId },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    return panicEvent;
  }
}
