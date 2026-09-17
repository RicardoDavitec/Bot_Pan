import { SamuCapabilitiesService } from './samu-capabilities.service';
import { FAIL_CLOSED_SAMU_CAPABILITIES } from './samu-capabilities.types';

const ON_PAYLOAD = {
  version: 1,
  integrationEnabled: true,
  panic: { enabled: true, tarmDirectAttend: false },
  health: { enabled: false, tarmDirectAttend: false },
  features: { sos: true, chat: true, call192: true },
  emergencyPstn: '192',
  samuPublicBaseUrl: 'https://samu.franca.sp.gov.br',
};

describe('SamuCapabilitiesService', () => {
  it('fail-closed em HTTP erro e JSON invalido', async () => {
    const api = {
      fetchJson: jest.fn()
        .mockResolvedValueOnce({ ok: false, status: 401, data: null })
        .mockResolvedValueOnce({ ok: true, status: 200, data: { version: 9 } }),
    };
    const svc = new SamuCapabilitiesService(api as any);
    await expect(svc.getCapabilities()).resolves.toEqual(FAIL_CLOSED_SAMU_CAPABILITIES);
    await expect(svc.getIntegrationStatus()).resolves.toBe('off');
  });

  it('cacheia payload valido e nao refaz fetch no TTL', async () => {
    const api = {
      fetchJson: jest.fn().mockResolvedValue({ ok: true, status: 200, data: ON_PAYLOAD }),
    };
    const svc = new SamuCapabilitiesService(api as any);
    const a = await svc.getCapabilities();
    const b = await svc.getCapabilities();
    expect(a.integrationEnabled).toBe(true);
    expect(b).toBe(a);
    expect(api.fetchJson).toHaveBeenCalledTimes(1);
    await expect(svc.getIntegrationStatus()).resolves.toBe('on');
  });
});
