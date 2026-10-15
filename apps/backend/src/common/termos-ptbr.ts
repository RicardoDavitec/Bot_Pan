import { Transform } from 'class-transformer';

/**
 * RN-039 (S4.P7): a API aceita os termos em portugues brasileiro (com ou sem acento, qualquer caixa,
 * espaco ou hifen) e os traduz para o valor canonico gravado no banco. Os termos em ingles continuam
 * aceitos por compatibilidade com APKs e integracoes antigas.
 */
export type Glossario<T extends string> = Readonly<Record<T, readonly string[]>>;

export const TIPO_EVENTO: Glossario<'PANIC' | 'HEALTH'> = {
  PANIC: ['PANICO', 'EMERGENCIA_PANICO', 'SEGURANCA', 'PANIC'],
  HEALTH: ['SAUDE', 'EMERGENCIA_SAUDE', 'EMERGENCIA_MEDICA', 'HEALTH'],
};

export const MODO_ACIONAMENTO: Glossario<'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH'> = {
  DEFAULT: ['PADRAO', 'NORMAL', 'DEFAULT'],
  CAMOUFLAGE: ['CAMUFLAGEM', 'CAMUFLADO', 'DISFARCE', 'DISFARCADO', 'CAMOUFLAGE'],
  HEALTH: ['SAUDE', 'HEALTH'],
};

export const PERFIL_RISCO: Glossario<'LOW' | 'MEDIUM' | 'HIGH'> = {
  LOW: ['BAIXO', 'LOW'],
  MEDIUM: ['MEDIO', 'MODERADO', 'MEDIUM'],
  HIGH: ['ALTO', 'HIGH'],
};

export const SERVICO: Glossario<'PANIC' | 'HEALTH' | 'BOTH'> = {
  PANIC: ['PANICO', 'SEGURANCA', 'PANIC'],
  HEALTH: ['SAUDE', 'HEALTH'],
  BOTH: ['AMBOS', 'PANICO_E_SAUDE', 'SAUDE_E_PANICO', 'BOTH'],
};

export const RESPOSTA_ALERTA: Glossario<'ACKNOWLEDGED' | 'REJECTED'> = {
  ACKNOWLEDGED: ['RECONHECIDO', 'ESTOU_INDO', 'VOU_AJUDAR', 'ACEITO', 'ACKNOWLEDGED'],
  REJECTED: ['RECUSADO', 'NAO_POSSO', 'NAO_POSSO_ATENDER', 'REJECTED'],
};

export function normalizarTermo(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s-]+/g, '_');
  return t || null;
}

export function traduzirTermo<T extends string>(glossario: Glossario<T>, value: unknown): T | null {
  const t = normalizarTermo(value);
  if (!t) return null;
  for (const canonico of Object.keys(glossario) as T[]) {
    if (glossario[canonico].includes(t)) return canonico;
  }
  return null;
}

/** Termos aceitos em portugues para mensagens de validacao (primeiro sinonimo de cada valor). */
export function termosAceitos<T extends string>(glossario: Glossario<T>): string {
  const nomes = (Object.keys(glossario) as T[]).map((k) => glossario[k][0]);
  return nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} ou ${nomes[nomes.length - 1]}` : nomes[0];
}

/** Traduz o termo antes do `@IsIn`; termo desconhecido segue intacto para a validacao recusar. */
export function TermoPtBr<T extends string>(glossario: Glossario<T>) {
  return Transform(({ value }) => (value == null || value === '' ? value : traduzirTermo(glossario, value) ?? value));
}
