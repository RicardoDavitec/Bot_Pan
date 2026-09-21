function envFlag(name: string, defaultOn = false): boolean {
  const raw = process.env[name]?.trim().toLowerCase();
  if (raw === undefined || raw === '') return defaultOn;
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
}

/** CO1 — perfis Operador pânico/saúde/both na web (opção A). */
export function operatorProfilesEnabled(): boolean {
  return envFlag('BOT_PAN_OPERATOR_PROFILES', true);
}

/** CO2 — fluxo cuidador no APK e APIs /caregivers/me. */
export function caregiverModeEnabled(): boolean {
  return envFlag('CAREGIVER_MODE_ENABLED', true);
}

export type ChatIntegratedUiMode = 'off' | 'mvp' | 'full';

/** CO3 — UX pós-SOS no mobile titular (`off` = duas abas legado). */
export function chatIntegratedUiMode(): ChatIntegratedUiMode {
  const raw = (process.env.CHAT_INTEGRATED_UI ?? 'mvp').trim().toLowerCase();
  if (raw === 'off' || raw === 'false' || raw === '0') return 'off';
  if (raw === 'full') return 'full';
  return 'mvp';
}
