import { resolveBotPanSosAuthorKind, resolveSosEventType, parseSamuSosResponse, clampEventTypeToService } from './samu-sos';

describe('samu-sos (I4.P1)', () => {
  it('mapeia papel Bot_Pan para autor do SOS', () => {
    expect(resolveBotPanSosAuthorKind({ role: 'TITULAR' })).toBe('USER');
    expect(resolveBotPanSosAuthorKind({ role: 'CUIDADOR' })).toBe('CONTACT');
    expect(resolveBotPanSosAuthorKind({ role: 'CONTATO' })).toBe('CONTACT');
    expect(resolveBotPanSosAuthorKind({ role: 'OPERADOR' })).toBe('OPERATOR');
    expect(resolveBotPanSosAuthorKind({ role: 'ADMIN_MASTER' })).toBe('OPERATOR');
    expect(resolveBotPanSosAuthorKind({ role: 'TITULAR', onBehalfOfOther: true })).toBe('CONTACT');
  });

  it('normaliza tipo e payload SAMU', () => {
    expect(resolveSosEventType('saude')).toBe('HEALTH');
    expect(resolveSosEventType(undefined)).toBe('PANIC');
    expect(parseSamuSosResponse({ attendanceId: 'a1', protocolCode: '26091700011' })).toEqual({
      attendanceId: 'a1',
      protocolCode: '26091700011',
      reusedEventId: null,
    });
    expect(parseSamuSosResponse({})).toBeNull();
  });

  it('RF3/RF5: cadastro manda no eventType', () => {
    expect(clampEventTypeToService('PANIC', 'HEALTH')).toBe('PANIC');
    expect(clampEventTypeToService('HEALTH', 'PANIC')).toBe('HEALTH');
    expect(clampEventTypeToService('BOTH', 'HEALTH')).toBe('HEALTH');
    expect(clampEventTypeToService('BOTH', 'PANIC')).toBe('PANIC');
  });
});
