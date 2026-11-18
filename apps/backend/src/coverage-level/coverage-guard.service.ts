import { ForbiddenException, Injectable, Logger, Optional } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { auditOrigin } from '../common/request-context';
import { PrismaService } from '../prisma/prisma.service';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';
import type { CoverageCapabilitiesFlags } from './coverage-capabilities.types';

export type CoverageCapabilityName =
  | 'panic'
  | 'camouflage'
  | 'chat'
  | 'health'
  | 'samu'
  | 'portal.minimal'
  | 'portal.activeManagement'
  | 'portal.full';

export const AUDIT_CAPABILITY_DENIED = 'capability_denied';

@Injectable()
export class CoverageGuardService {
  private readonly logger = new Logger(CoverageGuardService.name);

  constructor(
    private readonly coverage: CoverageCapabilitiesService,
    @Optional() private readonly prisma?: PrismaService,
  ) {}

  async flags(): Promise<CoverageCapabilitiesFlags> {
    const snap = await this.coverage.getCapabilities();
    return snap.capabilities;
  }

  async has(name: CoverageCapabilityName): Promise<boolean> {
    const caps = await this.flags();
    return this.readFlag(caps, name);
  }

  /**
   * Fail-closed: capability off → 403 + audit `capability_denied`.
   * Usar em **novos** usos; graça de OPEN fica no caller (não chamar require).
   */
  async require(name: CoverageCapabilityName, actorId?: string): Promise<void> {
    if (await this.has(name)) return;
    const level = this.coverage.readLevel();
    if (actorId && this.prisma?.auditLog) {
      try {
        await this.prisma.auditLog.create({
          data: {
            ...auditOrigin(),
            userId: actorId,
            action: AUDIT_CAPABILITY_DENIED,
            entityType: 'CoverageCapability',
            entityId: name,
            metadata: { capability: name, level } as Prisma.InputJsonValue,
          },
        });
      } catch (err) {
        this.logger.warn(`Falha ao auditar capability_denied: ${String(err)}`);
      }
    }
    throw new ForbiddenException({
      statusCode: 403,
      code: 'CAPABILITY_DENIED',
      capability: name,
      level,
      message: `Funcionalidade indisponível neste nível de abrangência (${name}).`,
    });
  }

  private readFlag(caps: CoverageCapabilitiesFlags, name: CoverageCapabilityName): boolean {
    switch (name) {
      case 'panic':
        return caps.panic;
      case 'camouflage':
        return caps.camouflage;
      case 'chat':
        return caps.chat;
      case 'health':
        return caps.health;
      case 'samu':
        return caps.samu;
      case 'portal.minimal':
        return caps.portal.minimal;
      case 'portal.activeManagement':
        return caps.portal.activeManagement;
      case 'portal.full':
        return caps.portal.full;
      default:
        return false;
    }
  }
}
