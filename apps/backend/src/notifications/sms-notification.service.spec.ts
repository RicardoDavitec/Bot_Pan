import { normalizePhoneForTwilio } from '../common/phone.util';
import { SmsNotificationService } from './sms-notification.service';

describe('SmsNotificationService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('getConfigurationStatus reflete variaveis de ambiente', () => {
    process.env.SMS_ENABLED = 'true';
    process.env.SMS_ACCOUNT_SID = 'AC123';
    process.env.SMS_AUTH_TOKEN = 'secret';
    process.env.SMS_MESSAGING_SERVICE_SID = 'MG123';

    const service = new SmsNotificationService();
    expect(service.getConfigurationStatus()).toEqual({
      enabled: true,
      configured: true,
      hasAccountSid: true,
      hasAuthToken: true,
      hasMessagingServiceSid: true,
    });
  });

  it('sendSms retorna not_configured quando SMS desabilitado', async () => {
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

  it('sendSms rejeita telefone invalido antes de chamar Twilio', async () => {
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

  it('normalizePhoneForTwilio formata BR para E.164', () => {
    expect(normalizePhoneForTwilio('(16) 99173-8657')).toBe('+5516991738657');
    expect(normalizePhoneForTwilio('+5516991738657')).toBe('+5516991738657');
    expect(normalizePhoneForTwilio('invalid')).toBeNull();
  });
});
