import { Injectable, Logger } from '@nestjs/common';
import { normalizePhoneForTwilio } from '../common/phone.util';

type SmsSendResult = {
  ok: boolean;
  providerMessageId?: string | null;
  error?: string | null;
};

export type SmsConfigurationStatus = {
  enabled: boolean;
  configured: boolean;
  hasAccountSid: boolean;
  hasAuthToken: boolean;
  hasMessagingServiceSid: boolean;
};

@Injectable()
export class SmsNotificationService {
  private readonly logger = new Logger(SmsNotificationService.name);

  getConfigurationStatus(): SmsConfigurationStatus {
    const enabled = (process.env.SMS_ENABLED ?? 'false').toLowerCase() === 'true';
    const hasAccountSid = Boolean(process.env.SMS_ACCOUNT_SID?.trim());
    const hasAuthToken = Boolean(process.env.SMS_AUTH_TOKEN?.trim());
    const hasMessagingServiceSid = Boolean(process.env.SMS_MESSAGING_SERVICE_SID?.trim());

    return {
      enabled,
      configured: hasAccountSid && hasAuthToken && hasMessagingServiceSid,
      hasAccountSid,
      hasAuthToken,
      hasMessagingServiceSid,
    };
  }

  async sendSms(params: {
    to: string;
    message: string;
    panicEventId: string;
    eventType: string;
    contactId?: string | null;
  }): Promise<SmsSendResult> {
    const status = this.getConfigurationStatus();

    if (!status.enabled || !status.configured) {
      this.logger.warn(
        `SMS não enviado para ${params.to}: credenciais Twilio ausentes ou integração desabilitada`,
      );
      return { ok: false, error: 'sms_gateway_not_configured' };
    }

    const normalizedPhone = normalizePhoneForTwilio(params.to);
    if (!normalizedPhone) {
      this.logger.warn(`SMS não enviado: telefone inválido (${params.to})`);
      return { ok: false, error: 'sms_invalid_recipient_phone' };
    }

    const accountSid = process.env.SMS_ACCOUNT_SID!.trim();
    const authToken = process.env.SMS_AUTH_TOKEN!.trim();
    const messagingServiceSid = process.env.SMS_MESSAGING_SERVICE_SID!.trim();
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    const body = new URLSearchParams({
      To: normalizedPhone,
      MessagingServiceSid: messagingServiceSid,
      Body: params.message,
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${basicAuth}`,
        },
        body: body.toString(),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'unreadable');
        const parsedError = this.parseTwilioError(response.status, errorBody);
        this.logger.warn(
          `Twilio HTTP ${response.status} para ${normalizedPhone}: ${parsedError.detail}`,
        );
        return {
          ok: false,
          error: parsedError.code,
        };
      }

      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: true,
        providerMessageId: typeof payload?.sid === 'string' ? payload.sid : null,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar SMS via Twilio para ${normalizedPhone}: ${message}`);
      return { ok: false, error: message };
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
