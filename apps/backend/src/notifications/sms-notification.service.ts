import { Injectable, Logger } from '@nestjs/common';

type SmsSendResult = {
  ok: boolean;
  providerMessageId?: string | null;
  error?: string | null;
};

@Injectable()
export class SmsNotificationService {
  private readonly logger = new Logger(SmsNotificationService.name);

  /**
   * Normaliza número de telefone para formato internacional Twilio.
   * Converte "16991738657" → "+5516991738657"
   */
  private normalizePhoneNumber(phone: string): string {
    // Mantem apenas digitos e um possivel '+' inicial.
    const trimmed = phone.trim();
    const cleanPhone = trimmed.startsWith('+')
      ? `+${trimmed.slice(1).replace(/\D/g, '')}`
      : trimmed.replace(/\D/g, '');

    // Se já começa com +, retorna como está
    if (cleanPhone.startsWith('+')) {
      return cleanPhone;
    }

    // Se começa com 55 (código Brasil), adiciona +
    if (cleanPhone.startsWith('55') && cleanPhone.length > 2) {
      return '+' + cleanPhone;
    }

    // Caso padrão: adiciona +55 (Brasil)
    return '+55' + cleanPhone;
  }

  async sendSms(params: {
    to: string;
    message: string;
    panicEventId: string;
    eventType: string;
    contactId?: string | null;
  }): Promise<SmsSendResult> {
    const enabled = (process.env.SMS_ENABLED ?? 'false').toLowerCase() === 'true';
    const accountSid = process.env.SMS_ACCOUNT_SID?.trim();
    const authToken = process.env.SMS_AUTH_TOKEN?.trim();
    const messagingServiceSid = process.env.SMS_MESSAGING_SERVICE_SID?.trim();

    if (!enabled || !accountSid || !authToken || !messagingServiceSid) {
      this.logger.warn(
        `SMS não enviado para ${params.to}: credenciais Twilio ausentes ou integração desabilitada`,
      );
      return { ok: false, error: 'sms_gateway_not_configured' };
    }

    const normalizedPhone = this.normalizePhoneNumber(params.to);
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
        this.logger.warn(`Twilio HTTP ${response.status} para ${params.to}: ${errorBody}`);
        return {
          ok: false,
          error: `sms_gateway_http_${response.status}`,
        };
      }

      const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: true,
        providerMessageId: typeof payload?.sid === 'string' ? payload.sid : null,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar SMS via Twilio para ${params.to}: ${message}`);
      return { ok: false, error: message };
    }
  }
}