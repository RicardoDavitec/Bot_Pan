import { Injectable, Logger } from '@nestjs/common';
import { SamuApiClient } from './samu-api.client';
import {
  FAIL_CLOSED_SAMU_CAPABILITIES,
  SAMU_CAPABILITIES_CACHE_MS,
  SAMU_CAPABILITIES_PATH,
  parseSamuCapabilities,
  samuIntegrationStatus,
  type SamuCapabilities,
  type SamuIntegrationStatus,
} from './samu-capabilities.types';

type CapsCache = {
  value: SamuCapabilities;
  expiresAtMs: number;
};

/**
 * Cache ≤ 60 s do último payload **válido**. Sem cache e falha/timeout → off (RN-INT-04).
 * Não reusa “última vez que estava on” depois do TTL.
 */
@Injectable()
export class SamuCapabilitiesService {
  private readonly logger = new Logger(SamuCapabilitiesService.name);
  private cache: CapsCache | null = null;
  private inflight: Promise<SamuCapabilities> | null = null;

  constructor(private readonly samuApi: SamuApiClient) {}

  async getCapabilities(): Promise<SamuCapabilities> {
    const now = Date.now();
    if (this.cache && now < this.cache.expiresAtMs) {
      return this.cache.value;
    }
    if (this.inflight) return this.inflight;

    this.inflight = this.refresh().finally(() => {
      this.inflight = null;
    });
    return this.inflight;
  }

  async getIntegrationStatus(): Promise<SamuIntegrationStatus> {
    return samuIntegrationStatus(await this.getCapabilities());
  }

  private async refresh(): Promise<SamuCapabilities> {
    const result = await this.samuApi.fetchJson<unknown>(SAMU_CAPABILITIES_PATH);
    if (!result.ok || result.data == null) {
      this.cache = null;
      if (result.status) {
        this.logger.warn(`Capabilities SAMU fail-closed: HTTP ${result.status}`);
      }
      return FAIL_CLOSED_SAMU_CAPABILITIES;
    }

    const parsed = parseSamuCapabilities(result.data);
    if (!parsed) {
      this.cache = null;
      this.logger.warn('Capabilities SAMU fail-closed: JSON invalido');
      return FAIL_CLOSED_SAMU_CAPABILITIES;
    }

    this.cache = {
      value: parsed,
      expiresAtMs: Date.now() + SAMU_CAPABILITIES_CACHE_MS,
    };
    return parsed;
  }
}
