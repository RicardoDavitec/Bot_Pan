import { Injectable, Logger } from '@nestjs/common';
import { SamuApiClient } from '../integrations/samu/samu-api.client';

/** S0.P5 (SUG-036): timeout curto da busca do titular (o proxy de operador usa 20 s). */
export const SIGS_CONTACT_SEARCH_TIMEOUT_MS = 2500;
const SIGS_BREAKER_FAILURES = 3;
const SIGS_BREAKER_OPEN_MS = 5 * 60 * 1000;
const SIGS_CONTACT_SEARCH_LIMIT = 5;

/** Candidato do cadastro da saúde. Minimizado: nome e CPF mascarado (RN/LGPD). */
export type SigsContactCandidate = {
  source: 'SIGS';
  name: string;
  cpfMasked: string | null;
};

/** `***.***.***-XX` (só os dígitos verificadores). CPF ausente/inválido = null. */
export function maskCpf(cpf?: string | null): string | null {
  const digits = (cpf ?? '').replace(/\D/g, '');
  if (digits.length !== 11) return null;
  return `***.***.***-${digits.slice(9)}`;
}

type SigsSearchResponse = {
  items?: { displayName?: string | null; nome?: string | null; cpf?: string | null }[];
};

/**
 * Busca de contato no SIGS (M2M SAMU), fallback da busca local quando o titular
 * liga o checkbox `sigsSearchEnabled`. Circuit breaker: 3 falhas seguidas abrem
 * por 5 min; a próxima tentativa meia-abre. Indisponível = null (busca local vale).
 */
@Injectable()
export class ContactsSigsSearchService {
  private readonly logger = new Logger(ContactsSigsSearchService.name);
  private failures = 0;
  private openedAt = 0;

  constructor(private readonly samuApi: SamuApiClient) {}

  breakerOpen(now = Date.now()): boolean {
    return this.failures >= SIGS_BREAKER_FAILURES && now - this.openedAt < SIGS_BREAKER_OPEN_MS;
  }

  private onSuccess() {
    this.failures = 0;
    this.openedAt = 0;
  }

  private onFailure(now = Date.now()) {
    this.failures += 1;
    if (this.failures >= SIGS_BREAKER_FAILURES) this.openedAt = now;
  }

  async searchByName(name: string): Promise<SigsContactCandidate[] | null> {
    if (this.breakerOpen()) {
      this.logger.warn('Busca SIGS de contato ignorada: circuito aberto (5 min).');
      return null;
    }
    const params = new URLSearchParams({ type: 'nome', q: name, op: 'contains' });
    const result = await this.samuApi.fetchJson<SigsSearchResponse>(
      `/sigs/patients/search?${params.toString()}`,
      undefined,
      SIGS_CONTACT_SEARCH_TIMEOUT_MS,
    );
    if (!result.ok || !result.data) {
      this.onFailure();
      this.logger.warn(`Busca SIGS de contato falhou (status=${result.status}).`);
      return null;
    }
    this.onSuccess();
    return (result.data.items ?? [])
      .map((item) => ({
        source: 'SIGS' as const,
        name: (item.displayName ?? item.nome ?? '').trim(),
        cpfMasked: maskCpf(item.cpf),
      }))
      .filter((item) => item.name.length > 0)
      .slice(0, SIGS_CONTACT_SEARCH_LIMIT);
  }
}
