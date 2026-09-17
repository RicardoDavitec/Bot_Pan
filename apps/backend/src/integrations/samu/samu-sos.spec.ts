import { resolveBotPanSosAuthorKind, resolveSosEventType, parseSamuSosResponse } from './samu-sos';

describe('samu-sos (I4.P1)', () => {
  it('mapeia papel Bot_Pan para autor do SOS', () => {
    expect(resolveBotPanSosAuthorKind({ role: 'USER' })).toBe('USER');
    expect(resolveBotPanSosAuthorKind({ role: 'CUIDADOR' })).toBe('CONTACT');
    expect(resolveBotPanSosAuthorKind({ role: 'ADMIN_MASTER' })).toBe('OPERATOR');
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
});
