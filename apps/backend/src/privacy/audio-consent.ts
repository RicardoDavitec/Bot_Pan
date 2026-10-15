/** S4.P8 (RN-014): versao vigente do termo especifico de gravacao de audio. */
export function currentAudioConsentVersion(): string {
  return process.env.AUDIO_CONSENT_VERSION?.trim() || '2026-10-audio';
}

export type AudioConsentState = {
  audioConsentVersion?: string | null;
  audioConsentAt?: Date | null;
  audioConsentRevokedAt?: Date | null;
};

/** Consentimento vale enquanto concedido e nao revogado; versao antiga continua valida ate nova decisao. */
export function hasAudioConsent(u: AudioConsentState | null | undefined): boolean {
  return Boolean(u?.audioConsentAt && u.audioConsentVersion && !u.audioConsentRevokedAt);
}

export function audioConsentFields(granted: boolean, version: string | undefined, ip: string | null, now = new Date()) {
  if (!granted) return { audioConsentRevokedAt: now };
  return {
    audioConsentVersion: (version?.trim() || currentAudioConsentVersion()).slice(0, 32),
    audioConsentAt: now,
    audioConsentIp: ip,
    audioConsentRevokedAt: null,
  };
}
