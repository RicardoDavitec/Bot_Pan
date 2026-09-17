import { FAIL_CLOSED_SAMU_CAPABILITIES, parseSamuCapabilities, samuIntegrationStatus } from './samu-capabilities.types';

describe('parseSamuCapabilities', () => {
  const valid = {
    version: 1 as const,
    integrationEnabled: true,
    panic: { enabled: true, tarmDirectAttend: false },
    health: { enabled: false, tarmDirectAttend: false },
    features: { sos: true, chat: true, call192: true },
    emergencyPstn: '192' as const,
    samuPublicBaseUrl: 'https://samu.franca.sp.gov.br',
  };

  it('aceita contrato v1 e nao passa campos extras', () => {
    const parsed = parseSamuCapabilities({ ...valid, callerName: 'nao-pii' });
    expect(parsed).toEqual(valid);
    expect(parsed && 'callerName' in parsed).toBe(false);
  });

  it('rejeita JSON invalido', () => {
    expect(parseSamuCapabilities(null)).toBeNull();
    expect(parseSamuCapabilities({ ...valid, version: 2 })).toBeNull();
    expect(parseSamuCapabilities({ ...valid, integrationEnabled: 'true' })).toBeNull();
    expect(parseSamuCapabilities({ ...valid, features: { sos: true } })).toBeNull();
  });

  it('status on/off sem PII', () => {
    expect(samuIntegrationStatus(valid)).toBe('on');
    expect(samuIntegrationStatus(FAIL_CLOSED_SAMU_CAPABILITIES)).toBe('off');
  });
});
