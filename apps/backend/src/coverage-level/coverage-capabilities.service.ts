import { BadRequestException, Injectable, Logger, Optional } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConfigAdminService } from '../admin/config.service';
import { normalizeCoverageLevel, type CoverageLevel } from '../admin/app-settings.types';
import { audioDurationsFromSettings } from '../config/panic.config';
import { auditOrigin } from '../common/request-context';
import { SamuCapabilitiesService } from '../integrations/samu/samu-capabilities.service';
import { PrismaService } from '../prisma/prisma.service';
import { resolveCapabilities } from './coverage-capabilities.matrix';
import {
  AUDIT_COVERAGE_LEVEL_CHANGED,
  WARNING_N1_NOT_RECOMMENDED,
  WARNING_N4_SAMU_OFF,
  type CoverageCapabilitiesResponse,
  type CoverageLevelUpdateResponse,
} from './coverage-capabilities.types';

@Injectable()
export class CoverageCapabilitiesService {
  private readonly logger = new Logger(CoverageCapabilitiesService.name);

  constructor(
    private readonly config: ConfigAdminService,
    private readonly samuCapabilities: SamuCapabilitiesService,
    @Optional() private readonly prisma?: PrismaService,
  ) {}

  /** Nível atual da instalação (cache AppSettings). */
  readLevel(): CoverageLevel {
    return normalizeCoverageLevel(this.config.read().coverageLevel);
  }

  async getCapabilities(): Promise<CoverageCapabilitiesResponse> {
    const level = this.readLevel();
    const samuCaps = await this.samuCapabilities.getCapabilities();
    const samuOn = samuCaps.integrationEnabled === true;
    const capabilities = resolveCapabilities(level, samuOn);
    const warnings: string[] = [];
    if (level === 1) warnings.push(WARNING_N1_NOT_RECOMMENDED);
    if (level === 4 && !samuOn) warnings.push(WARNING_N4_SAMU_OFF);

    const audio = audioDurationsFromSettings(this.config.read());
    return {
      version: 1,
      level,
      capabilities,
      warnings,
      audio,
    };
  }

  /**
   * F2.S140.P2 — troca o teto da instalação.
   * N1 exige `acknowledgeN1Risk: true`. Auditoria `coverage_level_changed`.
   */
  async setLevel(
    actorId: string,
    nextLevel: CoverageLevel,
    acknowledgeN1Risk = false,
  ): Promise<CoverageLevelUpdateResponse> {
    const level = normalizeCoverageLevel(nextLevel);
    if (level === 1 && acknowledgeN1Risk !== true) {
      throw new BadRequestException({
        statusCode: 400,
        code: 'COVERAGE_N1_ACK_REQUIRED',
        message: WARNING_N1_NOT_RECOMMENDED,
        requireAcknowledgeN1Risk: true,
      });
    }

    const previousLevel = this.readLevel();
    if (previousLevel === level) {
      const current = await this.getCapabilities();
      return { ...current, previousLevel, changed: false };
    }

    await this.config.writeCoverageLevel(level, actorId);

    if (this.prisma?.auditLog) {
      try {
        await this.prisma.auditLog.create({
          data: {
            ...auditOrigin(),
            userId: actorId,
            action: AUDIT_COVERAGE_LEVEL_CHANGED,
            entityType: 'AppSetting',
            entityId: 'coverageLevel',
            metadata: {
              from: previousLevel,
              to: level,
              acknowledgeN1Risk: level === 1 ? true : undefined,
              warningN1: level === 1 ? WARNING_N1_NOT_RECOMMENDED : undefined,
            } as Prisma.InputJsonValue,
          },
        });
      } catch (err) {
        this.logger.error(`Falha ao auditar ${AUDIT_COVERAGE_LEVEL_CHANGED}: ${String(err)}`);
      }
    }

    const current = await this.getCapabilities();
    return { ...current, previousLevel, changed: true };
  }
}
