import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateNotificationLogDto } from './dto';

const notificationLogSelect = {
  id: true,
  panicEventId: true,
  targetToken: true,
  targetUserId: true,
  targetContactId: true,
  platform: true,
  attemptType: true,
  expoTicketId: true,
  receiptStatus: true,
  receiptDetails: true,
  receiptCheckedAt: true,
  success: true,
  error: true,
  createdAt: true,
} as const;

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(userId: string, dto: CreateNotificationLogDto) {
    await this.ensureOwnedPanicEvent(userId, dto.panicEventId);

    const log = await this.prisma.panicNotificationLog.create({
      data: {
        panicEventId: dto.panicEventId,
        targetToken: dto.targetToken,
        expoTicketId: dto.expoTicketId,
        receiptStatus: dto.receiptStatus,
        success: dto.success,
        error: dto.error,
      },
      select: notificationLogSelect,
    });

    await this.auditService.create(userId, {
      action: 'notification_log_created',
      entityType: 'PanicNotificationLog',
      entityId: log.id,
      metadata: {
        panicEventId: log.panicEventId,
        success: log.success,
      },
    });

    return log;
  }

  async findAll(userId: string, panicEventId?: string) {
    if (panicEventId) {
      await this.ensureOwnedPanicEvent(userId, panicEventId);
    }

    const where = panicEventId
      ? { panicEventId }
      : {
          panicEvent: {
            userId,
          },
        };

    return this.prisma.panicNotificationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: notificationLogSelect,
    });
  }

  private async ensureOwnedPanicEvent(userId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id: panicEventId, userId },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    return panicEvent;
  }
}
