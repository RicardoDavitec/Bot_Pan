import { Injectable, Logger } from '@nestjs/common';

type SmsSendResult = {
  ok: boolean;
  providerMessageId?: string | null;
  error?: string | null;
};

@Injectable()
export class SmsNotificationService {
  private readonly logger = new Logger(SmsNotificationService.name);

  async sendSms(params: {
    to: string;
    message: string;
    panicEventId: string;
    eventType: string;
    contactId?: string | null;
  }): Promise<SmsSendResult> {
    const enabled = (process.env.SMS_ENABLED ?? 'false').toLowerCase() === 'true';
    const gatewayUrl = process.env.SMS_GATEWAY_URL?.trim();
    const senderId = process.env.SMS_SENDER_ID?.trim();
    const gatewayToken = process.env.SMS_GATEWAY_TOKEN?.trim();

    if (!enabled || !gatewayUrl) {
      this.logger.warn(
        `SMS não enviado para ${params.to}: gateway ausente ou integração desabilitada`,
      );
      return { ok: false, error: 'sms_gateway_not_configured' };
    }

    try {
      const response = await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(gatewayToken ? { Authorization: `Bearer ${gatewayToken}` } : {}),
        },
        body: JSON.stringify({
          to: params.to,
          from: senderId,
          text: params.message,
          metadata: {
            panicEventId: params.panicEventId,
            eventType: params.eventType,
            contactId: params.contactId ?? null,
            channel: 'SMS',
          },
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'unreadable');
        this.logger.warn(`SMS gateway HTTP ${response.status} para ${params.to}: ${errorBody}`);
        return {
          ok: false,
          error: `sms_gateway_http_${response.status}`,
        };
      }

      const payload = await response.json().catch(() => ({}));
      return {
        ok: true,
        providerMessageId:
          typeof payload?.messageId === 'string'
            ? payload.messageId
            : typeof payload?.id === 'string'
              ? payload.id
              : null,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao enviar SMS para ${params.to}: ${message}`);
      return { ok: false, error: message };
    }
  }
}