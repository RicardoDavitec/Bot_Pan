import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('expoe samuIntegration off|on sem PII', async () => {
    const controller = new HealthController(
      { $queryRaw: async () => 1 } as any,
      { getConfigurationStatus: () => ({ enabled: false, configured: false }) } as any,
      { health: async () => ({ backend: 'raw' }) } as any,
      { getIntegrationStatus: async () => 'off' } as any,
    );

    const body = await controller.checkHealth();
    expect(body.samuIntegration).toBe('off');
    expect(JSON.stringify(body)).not.toMatch(/secret|token|cpf|phone/i);
  });
});
