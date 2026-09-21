/** Contrato I0/I2 — payload SAMU `GET /integrations/bot-pan/capabilities`. Sem PII. */

export const SAMU_CAPABILITIES_CACHE_MS = 60_000;
export const SAMU_DEFAULT_TIMEOUT_MS = 3_000;
/** Busca paciente SIGS no SAMU pode levar >3s (SQL Server Saude). */
export const SAMU_SIGS_DEFAULT_TIMEOUT_MS = 20_000;
export const SAMU_CAPABILITIES_PATH = '/integrations/bot-pan/capabilities';
export const SAMU_SOS_PATH = '/integrations/bot-pan/sos';
export const SAMU_CHAT_PATH = '/integrations/bot-pan/chat';
export const SAMU_SERVICE_TOKEN_PATH = '/auth/service/token';

export type SamuModeCapabilities = {
  enabled: boolean;
  tarmDirectAttend: boolean;
};

export type SamuCapabilities = {
  version: 1;
  integrationEnabled: boolean;
  panic: SamuModeCapabilities;
  health: SamuModeCapabilities;
  features: {
    sos: boolean;
    chat: boolean;
    call192: boolean;
  };
  emergencyPstn: '192';
  samuPublicBaseUrl: string;
};

export const FAIL_CLOSED_SAMU_CAPABILITIES: SamuCapabilities = {
  version: 1,
  integrationEnabled: false,
  panic: { enabled: false, tarmDirectAttend: false },
  health: { enabled: false, tarmDirectAttend: false },
  features: { sos: false, chat: false, call192: false },
  emergencyPstn: '192',
  samuPublicBaseUrl: 'https://samu.franca.sp.gov.br',
};

export type SamuIntegrationStatus = 'on' | 'off';

export function samuIntegrationStatus(caps: SamuCapabilities): SamuIntegrationStatus {
  return caps.integrationEnabled === true ? 'on' : 'off';
}

function asBool(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function asMode(value: unknown): SamuModeCapabilities | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const enabled = asBool(row.enabled);
  const tarmDirectAttend = asBool(row.tarmDirectAttend);
  if (enabled === null || tarmDirectAttend === null) return null;
  return { enabled, tarmDirectAttend };
}

/** Aceita só o contrato v1. JSON inválido → null (caller aplica fail-closed). */
export function parseSamuCapabilities(input: unknown): SamuCapabilities | null {
  if (!input || typeof input !== 'object') return null;
  const row = input as Record<string, unknown>;
  if (row.version !== 1) return null;
  const integrationEnabled = asBool(row.integrationEnabled);
  const panic = asMode(row.panic);
  const health = asMode(row.health);
  const featuresRaw = row.features;
  if (integrationEnabled === null || !panic || !health || !featuresRaw || typeof featuresRaw !== 'object') {
    return null;
  }
  const features = featuresRaw as Record<string, unknown>;
  const sos = asBool(features.sos);
  const chat = asBool(features.chat);
  const call192 = asBool(features.call192);
  if (sos === null || chat === null || call192 === null) return null;

  const pstn = row.emergencyPstn;
  const emergencyPstn = pstn === '192' || pstn === undefined || pstn === null ? '192' : null;
  if (!emergencyPstn) return null;

  const publicUrl =
    typeof row.samuPublicBaseUrl === 'string' && row.samuPublicBaseUrl.trim()
      ? row.samuPublicBaseUrl.trim()
      : FAIL_CLOSED_SAMU_CAPABILITIES.samuPublicBaseUrl;

  return {
    version: 1,
    integrationEnabled,
    panic,
    health,
    features: { sos, chat, call192 },
    emergencyPstn,
    samuPublicBaseUrl: publicUrl,
  };
}
