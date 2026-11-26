/** Contrato GET /coverage/capabilities (ARQ-003 / F2.S141). */

export type CoverageLevel = 1 | 2 | 3 | 4;

export type CoverageCapabilitiesFlags = {
  panic: boolean;
  camouflage: boolean;
  chat: boolean;
  health: boolean;
  portal: {
    minimal: boolean;
    activeManagement: boolean;
    full: boolean;
  };
  samu: boolean;
};

export type CoverageCapabilitiesResponse = {
  version: 1;
  level: CoverageLevel;
  capabilities: CoverageCapabilitiesFlags;
  warnings: string[];
  audio?: { panicS: number; healthS: number };
};

export const COVERAGE_LEVEL_OPTIONS: Array<{
  level: CoverageLevel;
  label: string;
  summary: string;
}> = [
  {
    level: 1,
    label: 'Simplório',
    summary: 'Pânico e camuflagem; portal mínimo. Não recomendável para operação institucional.',
  },
  {
    level: 2,
    label: 'Simples',
    summary: 'Inclui chat interativo e gestão ativa no portal.',
  },
  {
    level: 3,
    label: 'Pânico & Saúde',
    summary: 'Inclui saúde, cuidador/SIGS e painel completo Safe Vida.',
  },
  {
    level: 4,
    label: 'Integrado SAMU',
    summary: 'Inclui SOS, chat CRU e 192 sob fail-closed SAMU.',
  },
];

/** Aviso N1 (PT-BR acentuado) — espelha backend WARNING_N1_NOT_RECOMMENDED. */
export const COVERAGE_N1_WARNING =
  'Nível Simplório não é recomendável para operação institucional com RH e atendimento contínuos.';

export const COVERAGE_N1_CONFIRM_PROMPT =
  'Confirma selecionar o nível Simplório? Este modo reduz chat, saúde e gestão ativa. Só continue se compreende o risco operacional.';

/** Banner do painel quando o teto da instalação é N1. */
export const COVERAGE_N1_PANEL_BANNER =
  'Nível Simplório ativo: chat, saúde e gestão avançada ficam indisponíveis neste teto.';

/** Segundos de gravação lidos do painel. Sem o campo, 30 s (pânico) ou 45 s (saúde). */
export function audioRecordSeconds(
  coverage: { audio?: { panicS?: number; healthS?: number } } | null | undefined,
  health: boolean,
): number {
  const raw = health ? coverage?.audio?.healthS : coverage?.audio?.panicS;
  const n = Math.floor(Number(raw));
  const fallback = health ? 45 : 30;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(180, Math.max(5, n));
}
