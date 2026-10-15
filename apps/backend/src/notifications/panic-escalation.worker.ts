import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import { resolveEmergencyContactPhone } from '../common/phone.util';
import { SETTINGS_PATH } from '../admin/config-path';
import { PrismaService } from '../prisma/prisma.service';
import { SmsNotificationService } from './sms-notification.service';
import { VoiceNotificationService } from './voice-notification.service';

type AppSettings = {
  panicEscalationSlaSeconds?: number;
  healthEscalationSlaSeconds?: number;
  panicVoiceEscalationEnabled?: boolean;
  panicVoiceDelaySeconds?: number;
  panicVoiceMaxAttempts?: number;
};

@Injectable()
export class PanicEscalationWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PanicEscalationWorkerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly smsNotificationService: SmsNotificationService,
    private readonly voiceNotificationService: VoiceNotificationService,
  ) {}

  onModuleInit() {
    const intervalMs = Number(process.env.PANIC_ESCALATION_POLL_MS ?? 60_000);
    const safeIntervalMs = Number.isFinite(intervalMs) && intervalMs >= 15_000 ? intervalMs : 60_000;

    void this.processPendingEscalations();

    this.timer = setInterval(() => {
      void this.processPendingEscalations();
    }, safeIntervalMs);

    this.logger.log(`Worker de escalonamento iniciado (intervalo=${safeIntervalMs}ms)`);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async processPendingEscalations() {
    if (this.running) return;
    this.running = true;

    try {
      const settings = this.readSettings();
      const panicSla = this.normalizeSla(settings.panicEscalationSlaSeconds, 90);
      const healthSla = this.normalizeSla(settings.healthEscalationSlaSeconds, 180);
      const escalationLogs = (this.prisma as any).panicEscalationLog;

      const openEvents = await this.prisma.panicEvent.findMany({
        where: { status: 'OPEN' },
        select: {
          id: true,
          eventType: true,
          createdAt: true,
          userId: true,
          user: { select: { name: true } },
        },
        orderBy: { createdAt: 'asc' },
        take: 100,
      });

      for (const event of openEvents) {
        const slaSeconds = event.eventType === 'HEALTH' ? healthSla : panicSla;
        const dueAt = new Date(event.createdAt.getTime() + slaSeconds * 1000);
        if (Date.now() < dueAt.getTime()) continue;

        // S2.P1 (SUG-025): so reconhecimento declarado interrompe o SLA; visualizar nao.
        const acknowledgedCount = await this.prisma.panicEventAcknowledge.count({
          where: { panicEventId: event.id, status: 'ACKNOWLEDGED' },
        });
        if (acknowledgedCount > 0) continue;

        const alreadyQueued = await escalationLogs.findFirst({
          where: {
            panicEventId: event.id,
            channel: 'INTERNAL',
            stage: 'SLA_DUE',
          },
          select: { id: true },
        });

        if (alreadyQueued) continue;

        await escalationLogs.create({
          data: {
            panicEventId: event.id,
            eventType: event.eventType,
            channel: 'INTERNAL',
            stage: 'SLA_DUE',
            slaSeconds,
            scheduledFor: dueAt,
            executedAt: new Date(),
            status: 'READY_FOR_FALLBACK',
            details: {
              nextChannel: 'SMS',
              reason: 'no_acknowledge_before_sla',
              acknowledgedCount,
              escalationWindowSeconds: slaSeconds,
            },
          },
        });

        await this.processSmsFallback(event.id, event.eventType, slaSeconds, event.user.name, event.userId);
        await this.processVoiceEscalation(event.id, event.eventType, event.createdAt, event.user.name, event.userId, settings);

        this.logger.warn(
          `Evento ${event.id} sem leitura no SLA (${event.eventType}); fallback SMS executado`,
        );
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao processar escalonamentos: ${message}`);
    } finally {
      this.running = false;
    }
  }

  private readSettings(): AppSettings {
    try {
      const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
      return JSON.parse(raw) as AppSettings;
    } catch {
      return {};
    }
  }

  private normalizeSla(value: number | undefined, fallback: number) {
    const candidate = Number(value);
    if (!Number.isFinite(candidate)) return fallback;
    return Math.max(10, Math.floor(candidate));
  }

  private async processSmsFallback(
    panicEventId: string,
    eventType: string,
    slaSeconds: number,
    ownerName: string | null,
    ownerUserId: string,
  ) {
    const escalationLogs = (this.prisma as any).panicEscalationLog;
    const smsEnabled = (process.env.SMS_ENABLED ?? 'false').toLowerCase() === 'true';
    const smsAccountSid = process.env.SMS_ACCOUNT_SID?.trim();
    const smsAuthToken = process.env.SMS_AUTH_TOKEN?.trim();
    const smsMessagingServiceSid = process.env.SMS_MESSAGING_SERVICE_SID?.trim();

    if (!smsEnabled || !smsAccountSid || !smsAuthToken || !smsMessagingServiceSid) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'SMS',
          stage: 'SMS_NOT_CONFIGURED',
          slaSeconds,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: 'SKIPPED',
          details: {
            reason: 'sms_gateway_not_configured',
            smsEnabled,
            hasTwilioCredentials: !!(smsAccountSid && smsAuthToken && smsMessagingServiceSid),
          },
          error: 'sms_gateway_not_configured',
        },
      });
      return;
    }

    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, status: 'ATIVO' },
      select: {
        id: true,
        displayName: true,
        contactUser: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    if (contacts.length === 0) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'SMS',
          stage: 'NO_SMS_RECIPIENT',
          slaSeconds,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: 'SKIPPED',
          details: {
            reason: 'no_contacts_with_phone',
          },
        },
      });
      return;
    }

    const message = this.buildSmsMessage(ownerName, eventType, slaSeconds, panicEventId);
    let attemptedCount = 0;

    for (const contact of contacts) {
      const candidatePhone = resolveEmergencyContactPhone(contact.contactUser.phone, null);
      if (!candidatePhone) continue;
      attemptedCount += 1;

      const result = await this.smsNotificationService.sendSms({
        to: candidatePhone,
        message,
        panicEventId,
        eventType,
        contactId: contact.id,
      });

      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'SMS',
          stage: 'SMS_ATTEMPT',
          targetContactId: contact.id,
          targetPhone: candidatePhone,
          slaSeconds,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: result.ok ? 'SENT' : 'FAILED',
          details: {
            contactName: contact.displayName?.trim() || contact.contactUser.name,
            sourcePhone: contact.contactUser.phone ?? null,
            providerMessageId: result.providerMessageId ?? '',
            messagePreview: message.slice(0, 120),
          },
          error: result.ok ? null : result.error ?? 'sms_send_failed',
        },
      });
    }

    if (attemptedCount === 0) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'SMS',
          stage: 'NO_SMS_RECIPIENT',
          slaSeconds,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: 'SKIPPED',
          details: {
            reason: 'no_contacts_with_phone',
            totalContacts: contacts.length,
          },
        },
      });
    }
  }

  private buildSmsMessage(ownerName: string | null, eventType: string, slaSeconds: number, panicEventId?: string) {
    const subject = eventType === 'HEALTH' ? 'Alerta de saude' : 'Alerta de panico';
    const kind = eventType === 'HEALTH' ? 'saude' : 'panico';
    const linkPart = panicEventId ? ` Acesse: botaodopanico://received/${panicEventId}` : '';
    return `${subject}: ${ownerName ?? 'Uma pessoa'} acionou um evento de ${kind}. Sem resp. em ${slaSeconds}s.${linkPart} Abra o app.`;
  }

  private async processVoiceEscalation(
    panicEventId: string,
    eventType: string,
    createdAt: Date,
    ownerName: string | null,
    ownerUserId: string,
    settings: AppSettings,
  ) {
    if (eventType !== 'PANIC') return;
    if (!settings.panicVoiceEscalationEnabled) return;

    const voiceDelaySeconds = this.normalizeSla(settings.panicVoiceDelaySeconds, 120);
    const voiceDueAt = new Date(createdAt.getTime() + voiceDelaySeconds * 1000);
    if (Date.now() < voiceDueAt.getTime()) return;

    const escalationLogs = (this.prisma as any).panicEscalationLog;
    const alreadyAttempted = await escalationLogs.findFirst({
      where: { panicEventId, channel: 'VOICE' },
      select: { id: true },
    });
    if (alreadyAttempted) return;

    const voiceStatus = this.voiceNotificationService.getConfigurationStatus();
    if (!voiceStatus.enabled || !voiceStatus.configured) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'VOICE',
          stage: 'VOICE_NOT_CONFIGURED',
          slaSeconds: voiceDelaySeconds,
          scheduledFor: voiceDueAt,
          executedAt: new Date(),
          status: 'SKIPPED',
          details: { reason: 'voice_gateway_not_configured' },
          error: 'voice_gateway_not_configured',
        },
      });
      return;
    }

    const maxAttempts = Math.max(1, Number(settings.panicVoiceMaxAttempts ?? 1));
    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, status: 'ATIVO', voiceAlertOptIn: true },
      select: {
        id: true,
        displayName: true,
        contactUser: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: maxAttempts,
    });

    if (contacts.length === 0) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'VOICE',
          stage: 'NO_VOICE_RECIPIENT',
          slaSeconds: voiceDelaySeconds,
          scheduledFor: voiceDueAt,
          executedAt: new Date(),
          status: 'SKIPPED',
          details: { reason: 'no_opt_in_contacts_with_phone' },
        },
      });
      return;
    }

    let attemptedCount = 0;
    for (const contact of contacts) {
      const candidatePhone = resolveEmergencyContactPhone(contact.contactUser.phone, null);
      if (!candidatePhone) continue;
      attemptedCount += 1;

      const result = await this.voiceNotificationService.placeEmergencyCall({
        to: candidatePhone,
        panicEventId,
        eventType,
        ownerName,
        contactId: contact.id,
      });

      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'VOICE',
          stage: 'VOICE_ATTEMPT',
          targetContactId: contact.id,
          targetPhone: candidatePhone,
          slaSeconds: voiceDelaySeconds,
          scheduledFor: voiceDueAt,
          executedAt: new Date(),
          status: result.ok ? 'SENT' : 'FAILED',
          details: {
            contactName: contact.displayName?.trim() || contact.contactUser.name,
            providerCallSid: result.providerCallSid ?? '',
          },
          error: result.ok ? null : result.error ?? 'voice_call_failed',
        },
      });
    }

    if (attemptedCount === 0) {
      await escalationLogs.create({
        data: {
          panicEventId,
          eventType,
          channel: 'VOICE',
          stage: 'NO_VOICE_RECIPIENT',
          slaSeconds: voiceDelaySeconds,
          scheduledFor: voiceDueAt,
          executedAt: new Date(),
          status: 'SKIPPED',
          details: { reason: 'no_contacts_with_phone' },
        },
      });
    }
  }
}