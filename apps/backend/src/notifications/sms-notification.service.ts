import { Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigAdminService, type AppSettings } from '../admin/config.service';
import { mergeAppSettings } from '../admin/app-settings.types';
import { normalizePhoneForTwilio } from '../common/phone.util';
import { deviceGatewayUrl, probeDeviceGateway, sendDeviceSms } from './sms-device-gateway';

type SmsSendResult = {
  ok: boolean;
  providerMessageId?: string | null;
  error?: string | null;
  channel?: 'device' | 'twilio';
  fallbackFrom?: 'device';
  deviceError?: string;
};

export type SmsConfigurationStatus = {
  enabled: boolean;
  configured: boolean;
  ready: boolean;
  primary: 'device' | 'twilio';
  deviceReady: boolean;
  twilioReady: boolean;
  twilioFallback: boolean;
  /** Chip ainda sem URL: o envio segue pela Twilio enquanto ela estiver ligada. */
  legacyTwilio: boolean;
  hasAccountSid: boolean;
  hasAuthToken: boolean;
  hasMessagingServiceSid: boolean;
};

type ResolvedDevice = {
  enabled: boolean;
  baseUrl: string;
  username: string;
  password: string;
  simNumber: 1 | 2;
  ready: boolean;
};

@Injectable()
export class SmsNotificationService {
  private readonly logger = new Logger(SmsNotificationService.name);

  constructor(@Optional() private readonly settings?: ConfigAdminService) {}

  getConfigurationStatus(): SmsConfigurationStatus {
    const resolved = this.resolve();
    const route = this.route(resolved);
    const legacyTwilio = route === 'twilio'
      && resolved.primary === 'device'
      && !resolved.device.baseUrl.trim();
    return {
      enabled: resolved.device.enabled || resolved.twilio.enabled,
      configured: resolved.device.ready || resolved.twilio.configured,
      ready: route !== 'none',
      primary: resolved.primary,
      deviceReady: resolved.device.ready,
      twilioReady: resolved.twilio.configured,
      twilioFallback: resolved.twilio.fallback,
      legacyTwilio,
      hasAccountSid: resolved.twilio.hasAccountSid,
      hasAuthToken: resolved.twilio.hasAuthToken,
      hasMessagingServiceSid: resolved.twilio.hasMessagingServiceSid,
    };
  }

  async sendSms(params: {
    to: string;
    message: string;
    panicEventId: string;
    eventType: string;
    contactId?: string | null;
  }): Promise<SmsSendResult> {
    const normalizedPhone = normalizePhoneForTwilio(params.to);
    if (!normalizedPhone) {
      this.logger.warn(`SMS não enviado: telefone inválido (${params.to})`);
      return { ok: false, error: 'sms_invalid_recipient_phone' };
    }

    const resolved = this.resolve();
    const route = this.route(resolved);
    if (route === 'none') {
      const invalidUrl = resolved.primary === 'device'
        && resolved.device.enabled
        && Boolean(resolved.device.baseUrl.trim())
        && !resolved.device.ready;
      this.logger.warn(`SMS não enviado para ${normalizedPhone}: nenhum canal configurado`);
      return { ok: false, error: invalidUrl ? 'sms_device_url_invalid' : 'sms_gateway_not_configured' };
    }
    if (route === 'twilio') {
      if (resolved.primary === 'device') {
        const reason = resolved.device.baseUrl.trim() ? 'URL do chip inválida' : 'Canal do chip sem URL';
        this.logger.warn(`${reason}; SMS para ${normalizedPhone} segue pela Twilio`);
      }
      return this.sendTwilio(normalizedPhone, params.message);
    }

    const deviceResult = await sendDeviceSms({
      baseUrl: resolved.device.baseUrl,
      username: resolved.device.username,
      password: resolved.device.password,
      toE164: normalizedPhone,
      text: params.message,
      simNumber: resolved.device.simNumber,
    });
    if (deviceResult.ok) {
      return { ok: true, providerMessageId: deviceResult.id, channel: 'device' };
    }
    this.logger.warn(`SMS pelo chip falhou para ${normalizedPhone}: ${deviceResult.error}`);
    if (resolved.twilio.fallback && resolved.twilio.configured) {
      const twilio = await this.sendTwilio(normalizedPhone, params.message);
      return twilio.ok
        ? { ...twilio, fallbackFrom: 'device', deviceError: deviceResult.error }
        : { ok: false, error: deviceResult.error, channel: 'device' };
    }
    return { ok: false, error: deviceResult.error, channel: 'device' };
  }

  async probeDevice(input?: { baseUrl?: string; username?: string; password?: string }) {
    const device = this.resolve().device;
    const baseUrl = input?.baseUrl?.trim() || device.baseUrl;
    const username = input?.username?.trim() ? input.username.trim() : device.username;
    const password = input?.password?.trim() ? input.password : device.password;
    const result = await probeDeviceGateway({ baseUrl, username, password });
    if (!result.ok) return { ok: false as const, error: result.error, httpStatus: result.httpStatus };
    return { ok: true as const };
  }

  async sendTest(to: string): Promise<SmsSendResult> {
    return this.sendSms({
      to,
      message: 'VitaGuard: teste do canal de SMS pelo chip Algar. Pode ignorar esta mensagem.',
      panicEventId: 'sms-test',
      eventType: 'SMS_TEST',
    });
  }

  /** device = tenta o chip; twilio = só a alternativa; none = não envia. */
  private route(resolved: { primary: 'device' | 'twilio'; device: ResolvedDevice; twilio: TwilioResolved }): 'device' | 'twilio' | 'none' {
    if (resolved.primary === 'twilio') return resolved.twilio.configured ? 'twilio' : 'none';
    if (!resolved.device.enabled) return 'none';
    if (resolved.device.ready) return 'device';
    const urlMissing = !resolved.device.baseUrl.trim();
    const urlInvalid = !urlMissing && deviceGatewayUrl(resolved.device.baseUrl) === null;
    if (urlMissing && resolved.twilio.configured) return 'twilio';
    if (urlInvalid && resolved.twilio.fallback && resolved.twilio.configured) return 'twilio';
    return 'none';
  }

  private resolve(): { primary: 'device' | 'twilio'; device: ResolvedDevice; twilio: TwilioResolved } {
    const settings = mergeAppSettings(this.settings?.read());
    const primary = settings.smsPrimaryChannel === 'twilio' ? 'twilio' : 'device';
    return { primary, device: this.resolveDevice(settings), twilio: this.resolveTwilio(settings) };
  }

  private resolveDevice(settings: AppSettings): ResolvedDevice {
    const baseUrl = settings.smsDeviceBaseUrl?.trim() || process.env.SMS_DEVICE_BASE_URL?.trim() || '';
    const username = settings.smsDeviceUsername?.trim() || process.env.SMS_DEVICE_USERNAME?.trim() || '';
    const password = settings.smsDevicePassword?.trim() || process.env.SMS_DEVICE_PASSWORD || '';
    const simNumber = settings.smsDeviceSimNumber === 2 ? 2 : 1;
    const enabled = settings.smsDeviceEnabled !== false;
    return {
      enabled,
      baseUrl,
      username,
      password,
      simNumber,
      ready: enabled && deviceGatewayUrl(baseUrl) !== null,
    };
  }

  private resolveTwilio(settings: AppSettings): TwilioResolved {
    const hasAccountSid = Boolean(process.env.SMS_ACCOUNT_SID?.trim());
    const hasAuthToken = Boolean(process.env.SMS_AUTH_TOKEN?.trim());
    const hasMessagingServiceSid = Boolean(process.env.SMS_MESSAGING_SERVICE_SID?.trim());
    const enabled = (process.env.SMS_ENABLED ?? 'false').toLowerCase() === 'true';
    return {
      enabled,
      configured: enabled && hasAccountSid && hasAuthToken && hasMessagingServiceSid,
      fallback: settings.smsTwilioFallbackEnabled === true,
      hasAccountSid,
      hasAuthToken,
      hasMessagingServiceSid,
    };
  }

  private async sendTwilio(normalizedPhone: string, message: string): Promise<SmsSendResult> {
    const accountSid = process.env.SMS_ACCOUNT_SID?.trim();
    const authToken = process.env.SMS_AUTH_TOKEN?.trim();
    const messagingServiceSid = process.env.SMS_MESSAGING_SERVICE_SID?.trim();
    if (!accountSid || !authToken || !messagingServiceSid) {
      return { ok: false, error: 'sms_gateway_not_configured', channel: 'twilio' };
    }
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const body = new URLSearchParams({
      To: normalizedPhone,
      MessagingServiceSid: messagingServiceSid,
      Body: message,
    });
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${basicAuth}`,
        },
        body: body.toString(),
        redirect: 'error',
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'unreadable');
        const parsedError = this.parseTwilioError(response.status, errorBody);
        this.logger.warn(`Twilio HTTP ${response.status} para ${normalizedPhone}: ${parsedError.detail}`);
        return { ok: false, error: parsedError.code, channel: 'twilio' };
      }
      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: true,
        providerMessageId: typeof payload?.sid === 'string' ? payload.sid : null,
        channel: 'twilio',
      };
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar SMS via Twilio para ${normalizedPhone}: ${detail}`);
      return { ok: false, error: detail, channel: 'twilio' };
    }
  }

  private parseTwilioError(httpStatus: number, body: string): { code: string; detail: string } {
    try {
      const payload = JSON.parse(body) as { code?: number; message?: string };
      const twilioCode = payload.code;
      const twilioMessage = payload.message ?? body;
      if (twilioCode) {
        return {
          code: `sms_gateway_http_${httpStatus}:${twilioCode}`,
          detail: `[${twilioCode}] ${twilioMessage}`,
        };
      }
    } catch {
      // body não é JSON
    }
    return {
      code: `sms_gateway_http_${httpStatus}`,
      detail: body.slice(0, 500),
    };
  }
}

type TwilioResolved = {
  enabled: boolean;
  configured: boolean;
  fallback: boolean;
  hasAccountSid: boolean;
  hasAuthToken: boolean;
  hasMessagingServiceSid: boolean;
};
