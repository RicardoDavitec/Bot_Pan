import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { SamuApiClient } from './samu-api.client';

@Injectable()
export class SamuSigsProxyService {
  constructor(private readonly samuApi: SamuApiClient) {}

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

  private async forwardGet<T>(path: string): Promise<T> {
    const result = await this.samuApi.fetchJson<T>(path);
    if (!result.ok || result.data == null) {
      throw new ServiceUnavailableException({
        error: 'SAMU_SIGS_UNAVAILABLE',
        message: 'Busca SIGS indisponivel (SAMU/M2M)',
        status: result.status,
      });
    }
    return result.data;
  }
}
