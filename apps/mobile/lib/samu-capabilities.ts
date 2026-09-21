export type SamuCruFeature = 'sos' | 'chat' | 'call192';

export type SamuCapabilities = {
  version: 1;
  integrationEnabled: boolean;
  features: {
    sos: boolean;
    chat: boolean;
    call192: boolean;
  };
  emergencyPstn: string;
  client?: {
    chatIntegratedUi?: 'off' | 'mvp' | 'full';
    caregiverModeEnabled?: boolean;
  };
};

export const FAIL_CLOSED_SAMU_CAPABILITIES: SamuCapabilities = {
  version: 1,
  integrationEnabled: false,
  features: { sos: false, chat: false, call192: false },
  emergencyPstn: '192',
};

export const SAMU_CAPABILITIES_POLL_MS = 60_000;

export function parseSamuCapabilities(input: unknown): SamuCapabilities {
  if (!input || typeof input !== 'object') return FAIL_CLOSED_SAMU_CAPABILITIES;
  const row = input as Record<string, unknown>;
  const features = row.features;
  if (row.version !== 1 || !features || typeof features !== 'object') {
    return FAIL_CLOSED_SAMU_CAPABILITIES;
  }
  const f = features as Record<string, unknown>;
  if (typeof f.sos !== 'boolean' || typeof f.chat !== 'boolean' || typeof f.call192 !== 'boolean') {
    return FAIL_CLOSED_SAMU_CAPABILITIES;
  }
  const clientRaw = row.client;
  let client: SamuCapabilities['client'];
  if (clientRaw && typeof clientRaw === 'object') {
    const c = clientRaw as Record<string, unknown>;
    const ui = typeof c.chatIntegratedUi === 'string' ? c.chatIntegratedUi : undefined;
    client = {
      chatIntegratedUi: ui === 'off' || ui === 'full' || ui === 'mvp' ? ui : undefined,
      caregiverModeEnabled: c.caregiverModeEnabled === true ? true : c.caregiverModeEnabled === false ? false : undefined,
    };
  }

  return {
    version: 1,
    integrationEnabled: row.integrationEnabled === true,
    features: { sos: f.sos, chat: f.chat, call192: f.call192 },
    emergencyPstn: typeof row.emergencyPstn === 'string' && row.emergencyPstn.trim() ? row.emergencyPstn : '192',
    client,
  };
}

export function isSamuFeatureOn(caps: SamuCapabilities, feature: SamuCruFeature): boolean {
  return caps.features[feature] === true;
}

export function hasAnySamuCruAction(caps: SamuCapabilities): boolean {
  return isSamuFeatureOn(caps, 'sos') || isSamuFeatureOn(caps, 'chat') || isSamuFeatureOn(caps, 'call192');
}
