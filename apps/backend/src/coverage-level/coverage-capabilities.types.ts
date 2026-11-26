import type { CoverageLevel } from '../admin/app-settings.types';

/** Contrato ARQ-003 — GET /coverage/capabilities (modulo src/coverage-level). Sem PII. */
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
  /** N4 ∩ fail-closed SAMU (integrationEnabled). */
  samu: boolean;
};

export type CoverageCapabilitiesResponse = {
  version: 1;
  level: CoverageLevel;
  capabilities: CoverageCapabilitiesFlags;
  warnings: string[];
  /** F1.S1.P18 — segundos de gravação configurados no painel. */
  audio?: { panicS: number; healthS: number };
};

/** Resposta do PUT /coverage/level (F2.S140.P2). */
export type CoverageLevelUpdateResponse = CoverageCapabilitiesResponse & {
  previousLevel: CoverageLevel;
  changed: boolean;
};

export const AUDIT_COVERAGE_LEVEL_CHANGED = 'coverage_level_changed';

export const COVERAGE_LEVEL_LABELS: Record<CoverageLevel, string> = {
  1: 'Simplório',
  2: 'Simples',
  3: 'Pânico & Saúde',
  4: 'Integrado SAMU',
};

/** Aviso obrigatório ao operar em N1 (ADR-003). */
export const WARNING_N1_NOT_RECOMMENDED =
  'Nível Simplório não é recomendável para operação institucional com RH e atendimento contínuos.';

export const WARNING_N4_SAMU_OFF =
  'Nível 4 ativo, mas a integração SAMU está fail-closed (off). SOS, chat CRU e 192 permanecem indisponíveis.';
