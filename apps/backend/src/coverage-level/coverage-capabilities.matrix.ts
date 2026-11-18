import type { CoverageLevel } from '../admin/app-settings.types';
import type { CoverageCapabilitiesFlags } from './coverage-capabilities.types';

/**
 * Matriz canônica N1–N4 (anexo NA / ARQ-003).
 * `samuLocal` = teto do nível; a interseção com SAMU externo aplica-se no service.
 * N2: portal.full = false (gestão ativa via activeManagement; sem módulos só saúde/SIGS).
 */
export function matrixForLevel(level: CoverageLevel): Omit<CoverageCapabilitiesFlags, 'samu'> & { samuLocal: boolean } {
  const n = level;
  return {
    panic: true,
    camouflage: true,
    chat: n >= 2,
    health: n >= 3,
    portal: {
      minimal: true,
      activeManagement: n >= 2,
      full: n >= 3,
    },
    samuLocal: n >= 4,
  };
}

/** Deriva flags finais: matriz local ∧ (se N4) SAMU integrationEnabled. */
export function resolveCapabilities(
  level: CoverageLevel,
  samuIntegrationEnabled: boolean,
): CoverageCapabilitiesFlags {
  const local = matrixForLevel(level);
  return {
    panic: local.panic,
    camouflage: local.camouflage,
    chat: local.chat,
    health: local.health,
    portal: { ...local.portal },
    samu: local.samuLocal && samuIntegrationEnabled === true,
  };
}
