import { Injectable } from '@nestjs/common';
import { ConfigAdminService } from '../admin/config.service';
import { normalizeCoverageLevel, type CoverageLevel } from '../admin/app-settings.types';
import { SamuCapabilitiesService } from '../integrations/samu/samu-capabilities.service';
import { resolveCapabilities } from './coverage-capabilities.matrix';
import {
  WARNING_N1_NOT_RECOMMENDED,
  WARNING_N4_SAMU_OFF,
  type CoverageCapabilitiesResponse,
} from './coverage-capabilities.types';

@Injectable()
export class CoverageCapabilitiesService {
  constructor(
    private readonly config: ConfigAdminService,
    private readonly samuCapabilities: SamuCapabilitiesService,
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

    return {
      version: 1,
      level,
      capabilities,
      warnings,
    };
  }
}
