import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SamuApiClient } from './samu-api.client';
import { SAMU_SIGS_DEFAULT_TIMEOUT_MS } from './samu-capabilities.types';

@Injectable()
export class SamuSigsProxyService {
  constructor(
    private readonly samuApi: SamuApiClient,
    private readonly config: ConfigService,
  ) {}

  async searchTypes() {
    return this.forwardGet('/sigs/patients/search-types');
  }

  async search(query: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value?.trim()) params.set(key, value.trim());
    }
    return this.forwardGet(`/sigs/patients/search?${params.toString()}`);
  }

  async profile(matricula: string) {
    const id = matricula.replace(/\D/g, '');
    return this.forwardGet(`/sigs/patients/by-matricula/${id}/profile`);
  }

  private sigsTimeoutMs(): number {
    const raw = Number.parseInt(
      this.config.get<string>('SAMU_SIGS_TIMEOUT_MS') ?? process.env.SAMU_SIGS_TIMEOUT_MS ?? '',
      10,
    );
    return Number.isFinite(raw) && raw > 0 ? raw : SAMU_SIGS_DEFAULT_TIMEOUT_MS;
  }

  private async forwardGet<T>(path: string): Promise<T> {
    const result = await this.samuApi.fetchJson<T>(path, undefined, this.sigsTimeoutMs());
    if (!result.ok || result.data == null) {
      const message =
        result.status === 408
          ? 'Busca SIGS demorou demais (timeout SAMU). Tente de novo ou refine o filtro.'
          : result.status === 403
            ? 'Busca SIGS negada (escopo M2M SAMU). Verifique SERVICE_CLIENT_BOT_PAN_SCOPES.'
            : 'Busca SIGS indisponivel (SAMU/M2M)';
      throw new ServiceUnavailableException({
        error: 'SAMU_SIGS_UNAVAILABLE',
        message,
        status: result.status,
      });
    }
    return result.data;
  }
}
