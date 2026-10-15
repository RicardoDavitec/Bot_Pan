/** S2.P6 (SUG-039): escada de escalonamento por SLA (contato -> operador -> 190/192), regras puras. */

export type EscalationStage = 'OPERATOR_ALARM' | 'EMERGENCY_NUMBER';

export type EscalationSlas = {
  /** Sem "Estou indo" de contato ate aqui: SMS aos contatos e alarme ao operador. */
  contactAckS: number;
  /** Sem reconhecimento humano ate aqui: orientar 190 (PANIC) / 192 (HEALTH). */
  operatorAckS: number;
  /** Evento OPEN mais velho que isso nao escala (evita disparo sobre lixo de teste ou legado). */
  maxAgeS: number;
};

export const BACKOFF_BASE_S = 2;
export const MAX_STAGE_ATTEMPTS = 5;

function envSeconds(name: string, fallback: number, min: number): number {
  const raw = Number(process.env[name]);
  return Number.isFinite(raw) && raw >= min ? Math.floor(raw) : fallback;
}

export function resolveEscalationSlas(contactAckS: number): EscalationSlas {
  const operatorAckS = envSeconds('SLA_OPERATOR_ACK_S', 180, 30);
  return {
    contactAckS,
    operatorAckS: Math.max(operatorAckS, contactAckS + 30),
    maxAgeS: envSeconds('ESCALATION_MAX_AGE_S', 3600, 300),
  };
}

export function emergencyNumberFor(eventType: string): '190' | '192' {
  return eventType === 'HEALTH' ? '192' : '190';
}

/** Estagios devidos para a idade do evento, em ordem; os ja concluidos ficam de fora. */
export function dueStages(ageS: number, slas: EscalationSlas, finished: ReadonlySet<string>): EscalationStage[] {
  if (ageS > slas.maxAgeS) return [];
  const stages: EscalationStage[] = [];
  if (ageS >= slas.contactAckS && !finished.has('OPERATOR_ALARM')) stages.push('OPERATOR_ALARM');
  if (ageS >= slas.operatorAckS && !finished.has('EMERGENCY_NUMBER')) stages.push('EMERGENCY_NUMBER');
  return stages;
}

/** t_n = t0 * 2^n, n limitado a MAX_STAGE_ATTEMPTS. */
export function backoffDelayS(failures: number): number {
  return BACKOFF_BASE_S * 2 ** Math.min(Math.max(failures, 0), MAX_STAGE_ATTEMPTS);
}

export function canRetryStage(failures: number, lastFailureAt: Date | null, now = Date.now()): boolean {
  if (failures <= 0) return true;
  if (failures >= MAX_STAGE_ATTEMPTS) return false;
  if (!lastFailureAt) return true;
  return now - lastFailureAt.getTime() >= backoffDelayS(failures) * 1000;
}
