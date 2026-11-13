import { normalizePhoneForTwilio } from '../common/phone.util';
import { SmsNotificationService } from './sms-notification.service';

describe('SmsNotificationService', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.SMS_DEVICE_BASE_URL;
    delete process.env.SMS_DEVICE_USERNAME;
    delete process.env.SMS_DEVICE_PASSWORD;
  });

  afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  function settings(partial: Record<string, unknown>) {
    return { read: () => partial } as never;
  }

  it('sem URL do chip e com Twilio ligada, o envio segue pela Twilio', () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';

    const service = new SmsNotificationService();
    expect(service.getConfigurationStatus()).toEqual({
      enabled: true,
      configured: true,
      ready: true,
      primary: 'device',
      deviceReady: false,
      twilioReady: true,
      twilioFallback: false,
      legacyTwilio: true,
      hasAccountSid: true,
      hasAuthToken: true,
      hasMessagingServiceSid: true,
    });
  });

  it('sendSms retorna not_configured quando nenhum canal esta pronto', async () => {
    process.env.SMS_ENABLED = 'false';
    const service = new SmsNotificationService();
    const result = await service.sendSms({
      to: '16991738657',
      message: 'teste',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('sms_gateway_not_configured');
  });

  it('sendSms rejeita telefone invalido antes de chamar a rede', async () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';

    const service = new SmsNotificationService();
    const result = await service.sendSms({
      to: '123',
      message: 'teste',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('sms_invalid_recipient_phone');
  });

  it('canal padrao envia pelo chip e nao chama a Twilio', async () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 202,
      json: async () => ({ id: 'chip-1' }),
      text: async () => '',
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const service = new SmsNotificationService(settings({
      smsPrimaryChannel: 'device',
      smsDeviceEnabled: true,
      smsDeviceBaseUrl: 'http://10.1.1.8:8080',
      smsDeviceUsername: 'algar',
      smsDevicePassword: 'segredo',
      smsDeviceSimNumber: 1,
      smsTwilioFallbackEnabled: true,
    }));
    const result = await service.sendSms({
      to: '16999990000',
      message: 'alerta',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(result).toEqual({ ok: true, providerMessageId: 'chip-1', channel: 'device' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe('http://10.1.1.8:8080/message');
  });

  it('falha do chip usa a Twilio so quando a alternativa esta ligada', async () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, json: async () => ({}), text: async () => '' })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ sid: 'SM1' }),
        text: async () => '',
      });
    global.fetch = fetchMock as unknown as typeof fetch;

    const withFallback = new SmsNotificationService(settings({
      smsDeviceBaseUrl: 'http://10.1.1.8:8080',
      smsTwilioFallbackEnabled: true,
    }));
    const sent = await withFallback.sendSms({
      to: '16999990000',
      message: 'alerta',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(sent.ok).toBe(true);
    expect(sent.channel).toBe('twilio');
    expect(sent.fallbackFrom).toBe('device');
    expect(String(fetchMock.mock.calls[1][0])).toContain('api.twilio.com');

    fetchMock.mockReset();
    fetchMock.mockResolvedValue({ ok: false, status: 503, json: async () => ({}), text: async () => '' });
    const without = new SmsNotificationService(settings({
      smsDeviceBaseUrl: 'http://10.1.1.8:8080',
      smsTwilioFallbackEnabled: false,
    }));
    const failed = await without.sendSms({
      to: '16999990000',
      message: 'alerta',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(failed).toEqual({ ok: false, error: 'sms_device_http_503', channel: 'device' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('chip desligado nao cai na Twilio', async () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const service = new SmsNotificationService(settings({ smsDeviceEnabled: false, smsTwilioFallbackEnabled: true }));
    const result = await service.sendSms({
      to: '16999990000',
      message: 'alerta',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(result.error).toBe('sms_gateway_not_configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('canal Twilio ignora o celular', async () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ sid: 'SM9' }),
      text: async () => '',
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    const service = new SmsNotificationService(settings({
      smsPrimaryChannel: 'twilio',
      smsDeviceBaseUrl: 'http://10.1.1.8:8080',
    }));
    const result = await service.sendSms({
      to: '16999990000',
      message: 'alerta',
      panicEventId: 'evt-1',
      eventType: 'PANIC',
    });
    expect(result.channel).toBe('twilio');
    expect(String(fetchMock.mock.calls[0][0])).toContain('api.twilio.com');
  });

  it('normalizePhoneForTwilio formata BR para E.164', () => {
    expect(normalizePhoneForTwilio('(16) 99173-8657')).toBe('+5516991738657');
    expect(normalizePhoneForTwilio('+5516991738657')).toBe('+5516991738657');
    expect(normalizePhoneForTwilio('invalid')).toBeNull();
  });
});
