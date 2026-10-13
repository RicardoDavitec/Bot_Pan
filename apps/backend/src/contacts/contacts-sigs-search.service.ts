import { Injectable, Logger } from '@nestjs/common';
import { SamuApiClient } from '../integrations/samu/samu-api.client';

/** S0.P5 (SUG-036): orçamento total da busca do titular (o proxy de operador usa 20 s). */
export const SIGS_CONTACT_SEARCH_TIMEOUT_MS = 2500;
/** `op=contains` sem acerto varre o SIGS (~2,2–2,7 s); abaixo disso nem tenta. */
export const SIGS_CONTAINS_MIN_BUDGET_MS = 800;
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
 * liga o checkbox `sigsSearchEnabled`. `op=starts` primeiro (~0,2 s); `contains` só
 * se vier vazio e sobrar orçamento. Circuit breaker: 3 falhas seguidas do `starts`
 * abrem por 5 min; a próxima tentativa meia-abre. Indisponível = null (busca local vale).
 */
@Injectable()
export class ContactsSigsSearchService {
  private readonly logger = new Logger(ContactsSigsSearchService.name);
  private failures = 0;
  private openedAt = 0;
  clock: () => number = () => Date.now();

  constructor(private readonly samuApi: SamuApiClient) {}

  private fetchByName(name: string, op: 'starts' | 'contains', timeoutMs: number) {
    const params = new URLSearchParams({ type: 'nome', q: name, op });
    return this.samuApi.fetchJson<SigsSearchResponse>(
      `/sigs/patients/search?${params.toString()}`,
      undefined,
      timeoutMs,
    );
  }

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
    const deadline = this.clock() + SIGS_CONTACT_SEARCH_TIMEOUT_MS;
    const starts = await this.fetchByName(name, 'starts', SIGS_CONTACT_SEARCH_TIMEOUT_MS);
    if (!starts.ok || !starts.data) {
      this.onFailure();
      this.logger.warn(`Busca SIGS de contato falhou (status=${starts.status}).`);
      return null;
    }
    this.onSuccess();

    let items = starts.data.items ?? [];
    const remaining = deadline - this.clock();
    if (items.length === 0 && remaining >= SIGS_CONTAINS_MIN_BUDGET_MS) {
      // SIGS já respondeu: timeout do contains não é falha do breaker, só "sem resultado".
      const contains = await this.fetchByName(name, 'contains', remaining);
      if (contains.ok && contains.data) items = contains.data.items ?? [];
    }

    return items
      .map((item) => ({
        source: 'SIGS' as const,
        name: (item.displayName ?? item.nome ?? '').trim(),
        cpfMasked: maskCpf(item.cpf),
      }))
      .filter((item) => item.name.length > 0)
      .slice(0, SIGS_CONTACT_SEARCH_LIMIT);
  }
}
