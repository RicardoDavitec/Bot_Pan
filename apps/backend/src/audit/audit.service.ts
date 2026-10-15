import { Injectable } from '@nestjs/common';
import { Prisma, AuditLog } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuditLogDto } from './dto';
import { auditOrigin } from '../common/request-context';

const auditLogSelect = {
  id: true,
  userId: true,
  action: true,
  entityType: true,
  entityId: true,
  metadata: true,
  ip: true,
  userAgent: true,
  requestId: true,
  createdAt: true,
} as const;

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateAuditLogDto) {
    return this.prisma.auditLog.create({
      data: {
        ...auditOrigin(),
        userId,
        action: dto.action,
        entityType: dto.entityType,
        entityId: dto.entityId,
        metadata: dto.metadata as Prisma.InputJsonValue | undefined,
      },
      select: auditLogSelect,
    });
  }

  async findAll(userId: string) {
    return this.prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: auditLogSelect,
    });
  }
}
