import {
  CAMOUFLAGE_CHAT_OPT_IN_VERSION,
  isTitularBlockedFromCamouflageChat,
  titularMayChatInCamouflage,
} from './camouflage-chat-opt-in';

describe('camouflage chat opt-in (F2.S140.P4 / RN-045)', () => {
  it('DEFAULT nao bloqueia titular', () => {
    const event = { triggerMode: 'DEFAULT', userId: 't1', titularCamouflageChatOptInAt: null };
    expect(titularMayChatInCamouflage(event)).toBe(true);
    expect(isTitularBlockedFromCamouflageChat(event, 't1')).toBe(false);
  });

  it('CAMOUFLAGE bloqueia titular sem opt-in; contatos livres', () => {
    const event = { triggerMode: 'CAMOUFLAGE', userId: 't1', titularCamouflageChatOptInAt: null };
    expect(isTitularBlockedFromCamouflageChat(event, 't1')).toBe(true);
    expect(isTitularBlockedFromCamouflageChat(event, 'c1')).toBe(false);
  });

  it('opt-in libera titular', () => {
    const event = {
      triggerMode: 'CAMOUFLAGE',
      userId: 't1',
      titularCamouflageChatOptInAt: new Date(),
    };
    expect(titularMayChatInCamouflage(event)).toBe(true);
    expect(CAMOUFLAGE_CHAT_OPT_IN_VERSION).toBe('RN-045-v1');
  });
});
