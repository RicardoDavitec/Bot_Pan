import { Injectable, Logger } from '@nestjs/common';
import { normalizePhoneForTwilio } from '../common/phone.util';

type VoiceSendResult = {
  ok: boolean;
  providerCallSid?: string | null;
  error?: string | null;
};

export type VoiceConfigurationStatus = {
  enabled: boolean;
  configured: boolean;
  hasAccountSid: boolean;
  hasAuthToken: boolean;
  hasFromNumber: boolean;
};

@Injectable()
export class VoiceNotificationService {
  private readonly logger = new Logger(VoiceNotificationService.name);

  getConfigurationStatus(): VoiceConfigurationStatus {
    const enabled = (process.env.VOICE_ENABLED ?? 'false').toLowerCase() === 'true';
    const hasAccountSid = Boolean(process.env.SMS_ACCOUNT_SID?.trim() || process.env.VOICE_ACCOUNT_SID?.trim());
    const hasAuthToken = Boolean(process.env.SMS_AUTH_TOKEN?.trim() || process.env.VOICE_AUTH_TOKEN?.trim());
    const hasFromNumber = Boolean(process.env.VOICE_FROM_NUMBER?.trim());

    return {
      enabled,
      configured: hasAccountSid && hasAuthToken && hasFromNumber,
      hasAccountSid,
      hasAuthToken,
      hasFromNumber,
    };
  }

  async placeEmergencyCall(params: {
    to: string;
    panicEventId: string;
    eventType: string;
    ownerName: string | null;
    contactId?: string | null;
    /** RN-044 */
    triggerMode?: string | null;
  }): Promise<VoiceSendResult> {
    const status = this.getConfigurationStatus();

    if (!status.enabled || !status.configured) {
      this.logger.warn(`Ligacao nao realizada para ${params.to}: Voice desabilitado ou nao configurado`);
      return { ok: false, error: 'voice_gateway_not_configured' };
    }

    const normalizedPhone = normalizePhoneForTwilio(params.to);
    if (!normalizedPhone) {
      return { ok: false, error: 'voice_invalid_recipient_phone' };
    }

    const accountSid = (process.env.VOICE_ACCOUNT_SID ?? process.env.SMS_ACCOUNT_SID)!.trim();
    const authToken = (process.env.VOICE_AUTH_TOKEN ?? process.env.SMS_AUTH_TOKEN)!.trim();
    const fromNumber = process.env.VOICE_FROM_NUMBER!.trim();
    const webhookBase = (process.env.VOICE_WEBHOOK_BASE_URL ?? process.env.PUBLIC_API_URL ?? '').replace(/\/$/, '');
    const twimlQs = new URLSearchParams({
      eventType: params.eventType,
      ownerName: params.ownerName ?? 'titular',
    });
    if (params.triggerMode) twimlQs.set('triggerMode', params.triggerMode);
    const twimlUrl = webhookBase
      ? `${webhookBase}/notifications/voice/twiml?${twimlQs.toString()}`
      : undefined;

    if (!twimlUrl) {
      return { ok: false, error: 'voice_webhook_base_missing' };
    }

    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const body = new URLSearchParams({
      To: normalizedPhone,
      From: fromNumber,
      Url: twimlUrl,
      Method: 'POST',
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

      const payload = (await response.json()) as { sid?: string; message?: string };
      if (!response.ok) {
        this.logger.warn(`Twilio Voice HTTP ${response.status}: ${payload.message ?? 'erro desconhecido'}`);
        return { ok: false, error: `voice_gateway_http_${response.status}` };
      }

      return { ok: true, providerCallSid: payload.sid ?? null };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao disparar ligacao Twilio: ${message}`);
      return { ok: false, error: 'voice_gateway_request_failed' };
    }
  }
}
