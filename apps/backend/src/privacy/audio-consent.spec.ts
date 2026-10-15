import { audioConsentFields, hasAudioConsent } from './audio-consent';

describe('RN-014 (S4.P8) — consentimento especifico de audio', () => {
  it('concedido e nao revogado vale; ausente ou revogado nao vale', () => {
    const at = new Date('2026-10-15T12:00:00Z');
    expect(hasAudioConsent({ audioConsentVersion: '2026-10-audio', audioConsentAt: at })).toBe(true);
    expect(hasAudioConsent({ audioConsentVersion: null, audioConsentAt: null })).toBe(false);
    expect(hasAudioConsent({ audioConsentVersion: '2026-10-audio', audioConsentAt: at, audioConsentRevokedAt: at })).toBe(false);
    expect(hasAudioConsent(null)).toBe(false);
  });

  it('conceder grava versao, data e IP e limpa revogacao; revogar so marca a data', () => {
    const now = new Date('2026-10-15T13:00:00Z');
    expect(audioConsentFields(true, undefined, '10.0.0.1', now)).toEqual({
      audioConsentVersion: '2026-10-audio',
      audioConsentAt: now,
      audioConsentIp: '10.0.0.1',
      audioConsentRevokedAt: null,
    });
    expect(audioConsentFields(false, undefined, null, now)).toEqual({ audioConsentRevokedAt: now });
  });
});
