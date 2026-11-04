import { Injectable, Logger, OnModuleDestroy, OnModuleInit, Optional } from '@nestjs/common';
import { resolveEmergencyContactPhone } from '../common/phone.util';
import { ConfigAdminService } from '../admin/config.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmergencyExpoPushService } from './emergency-expo-push.service';
import {
  EscalationSlas,
  EscalationStage,
  canRetryStage,
  dueStages,
  emergencyNumberFor,
  resolveEscalationSlas,
} from './escalation-policy';
import { SmsNotificationService } from './sms-notification.service';
import { VoiceNotificationService } from './voice-notification.service';

type StageOutcome = { status: 'DONE' | 'FAILED' | 'SKIPPED'; details: Record<string, unknown>; error?: string };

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
    private readonly expoPush: EmergencyExpoPushService,
    @Optional() private readonly settings?: ConfigAdminService,
  ) {}

  onModuleInit() {
    // S2.P6 (SUG-039): varredura a cada 15 s (minimo 5 s).
    const intervalMs = Number(process.env.PANIC_ESCALATION_POLL_MS ?? 15_000);
    const safeIntervalMs = Number.isFinite(intervalMs) && intervalMs >= 5_000 ? intervalMs : 15_000;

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
          triggerMode: true,
          createdAt: true,
          userId: true,
          user: { select: { name: true } },
        },
        orderBy: { createdAt: 'asc' },
        take: 100,
      });

      for (const event of openEvents) {
        const slaSeconds = event.eventType === 'HEALTH' ? healthSla : panicSla;
        const slas = resolveEscalationSlas(slaSeconds);
        const ageS = Math.floor((Date.now() - event.createdAt.getTime()) / 1000);
        if (ageS < slaSeconds || ageS > slas.maxAgeS) continue;
        const dueAt = new Date(event.createdAt.getTime() + slaSeconds * 1000);

        // S2.P1 (SUG-025): so reconhecimento declarado interrompe o SLA; visualizar nao.
        const acknowledgedCount = await this.prisma.panicEventAcknowledge.count({
          where: { panicEventId: event.id, status: 'ACKNOWLEDGED' },
        });
        if (acknowledgedCount > 0) continue;

        await this.processVoiceEscalation(
          event.id,
          event.eventType,
          event.createdAt,
          event.user.name,
          event.userId,
          settings,
          event.triggerMode,
        );
        await this.processStagedEscalation(event, ageS, slas);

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

        await this.processSmsFallback(
          event.id,
          event.eventType,
          slaSeconds,
          event.user.name,
          event.userId,
          event.triggerMode,
        );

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

  /** S2.P6: contato -> operador -> 190/192. Cada estagio roda uma vez; falha retenta com backoff. */
  private async processStagedEscalation(
    event: { id: string; eventType: string; userId: string; user: { name: string | null } },
    ageS: number,
    slas: EscalationSlas,
  ) {
    const escalationLogs = (this.prisma as any).panicEscalationLog;
    const logs: Array<{ stage: string; status: string; executedAt: Date | null }> = await escalationLogs.findMany({
      where: { panicEventId: event.id, channel: 'ESCALATION' },
      select: { stage: true, status: true, executedAt: true },
      orderBy: { executedAt: 'desc' },
    });
    const finished = new Set(logs.filter((l) => l.status !== 'FAILED').map((l) => l.stage));

    for (const stage of dueStages(ageS, slas, finished)) {
      const failures = logs.filter((l) => l.stage === stage && l.status === 'FAILED');
      if (!canRetryStage(failures.length, failures[0]?.executedAt ?? null)) continue;

      let outcome: StageOutcome;
      try {
        outcome =
          stage === 'OPERATOR_ALARM'
            ? await this.alarmOperators(event, slas.contactAckS)
            : await this.adviseEmergencyNumber(event, slas.operatorAckS);
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        outcome = { status: 'FAILED', details: {}, error: msg };
      }

      await escalationLogs.create({
        data: {
          panicEventId: event.id,
          eventType: event.eventType,
          channel: 'ESCALATION',
          stage,
          slaSeconds: stage === 'OPERATOR_ALARM' ? slas.contactAckS : slas.operatorAckS,
          scheduledFor: new Date(Date.now() - (ageS - (stage === 'OPERATOR_ALARM' ? slas.contactAckS : slas.operatorAckS)) * 1000),
          executedAt: new Date(),
          status: outcome.status,
          details: { ...outcome.details, attempt: failures.length + 1, ageS },
          error: outcome.error ?? null,
        },
      });
      this.logger.warn(`Evento ${event.id}: escalonamento ${stage} -> ${outcome.status} (idade ${ageS}s)`);
    }
  }

  private async alarmOperators(
    event: { id: string; eventType: string; triggerMode?: string | null; user: { name: string | null } },
    slaSeconds: number,
  ): Promise<StageOutcome> {
    const service = event.eventType === 'HEALTH' ? 'HEALTH' : 'PANIC';
    const tokens = await this.prisma.deviceToken.findMany({
      where: { user: { role: 'OPERADOR', accountStatus: 'ACTIVE', service: { in: [service, 'BOTH'] } } },
      select: { token: true, userId: true, platform: true },
    });
    if (tokens.length === 0) {
      return { status: 'SKIPPED', details: { reason: 'no_operator_devices', panelOnly: true } };
    }
    const kind = event.eventType === 'HEALTH' ? 'saude' : 'panico';
    const camo = event.triggerMode === 'CAMOUFLAGE' ? ' Titular em modo camuflado.' : '';
    const sent = await this.expoPush.sendEntries(
      event.id,
      tokens.map((t) => ({
        token: t.token,
        ownerId: t.userId,
        platform: t.platform,
        attemptType: 'EXPO_ESCALATION' as const,
        message: {
          to: t.token,
          priority: 'high',
          sound: 'default',
          channelId: 'emergency-alerts-v3',
          title: 'ESCALADO: alerta sem resposta',
          body: `${event.user.name ?? 'Usuario'}: alerta de ${kind} sem confirmacao de contato em ${slaSeconds}s.${camo}`,
          data: {
            type: 'escalation_operator',
            panicEventId: event.id,
            triggerMode: event.triggerMode ?? 'DEFAULT',
            camouflage: String(event.triggerMode === 'CAMOUFLAGE'),
          },
        },
      })),
    );
    return sent > 0
      ? { status: 'DONE', details: { operatorDevices: tokens.length, sent } }
      : { status: 'FAILED', details: { operatorDevices: tokens.length }, error: 'operator_push_failed' };
  }

  private async adviseEmergencyNumber(
    event: { id: string; eventType: string; userId: string; user: { name: string | null } },
    slaSeconds: number,
  ): Promise<StageOutcome> {
    const number = emergencyNumberFor(event.eventType);
    const rejected = await this.prisma.panicEventAcknowledge.findMany({
      where: { panicEventId: event.id, status: 'REJECTED' },
      select: { contactUserId: true },
    });
    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: event.userId, status: 'ATIVO' },
      select: { contactUserId: true },
    });
    const skip = new Set(rejected.map((r) => r.contactUserId));
    const contactIds = contacts.map((c) => c.contactUserId).filter((id): id is string => !!id && !skip.has(id));
    const tokens = await this.prisma.deviceToken.findMany({
      where: { userId: { in: [event.userId, ...contactIds] } },
      select: { token: true, userId: true, platform: true },
    });
    if (tokens.length === 0) {
      return { status: 'SKIPPED', details: { reason: 'no_devices', number } };
    }
    const owner = event.user.name ?? 'a pessoa';
    const sent = await this.expoPush.sendEntries(
      event.id,
      tokens.map((t) => {
        const isOwner = t.userId === event.userId;
        return {
          token: t.token,
          ownerId: t.userId,
          platform: t.platform,
          attemptType: 'EXPO_ESCALATION' as const,
          message: isOwner
            ? {
                to: t.token,
                priority: 'high',
                // Sem canal de sirene e sem panicEventId: o APK trata read_receipt como aviso mudo.
                title: 'Atualizacao do atendimento',
                body: 'Abra o app para ver as opcoes de atendimento.',
                data: { type: 'read_receipt' },
              }
            : {
                to: t.token,
                priority: 'high',
                sound: 'default',
                channelId: 'emergency-alerts-v3',
                title: `Ninguem assumiu: ligue ${number}`,
                body: `Ninguem confirmou o alerta de ${owner} em ${slaSeconds}s. Ligue ${number} agora.`,
                data: { type: 'escalation_emergency_number', panicEventId: event.id, number },
              },
        };
      }),
    );
    return sent > 0
      ? { status: 'DONE', details: { number, devices: tokens.length, sent, contacts: contactIds.length } }
      : { status: 'FAILED', details: { number, devices: tokens.length }, error: 'emergency_number_push_failed' };
  }

  private readSettings(): AppSettings {
    return this.settings?.read() ?? {};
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
    triggerMode?: string | null,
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

    const message = this.buildSmsMessage(ownerName, eventType, slaSeconds, panicEventId, triggerMode);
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

  private buildSmsMessage(
    ownerName: string | null,
    eventType: string,
    slaSeconds: number,
    panicEventId?: string,
    triggerMode?: string | null,
  ) {
    const subject = eventType === 'HEALTH' ? 'Alerta de saude' : 'Alerta de panico';
    const kind = eventType === 'HEALTH' ? 'saude' : 'panico';
    const linkPart = panicEventId ? ` Acesse: botaodopanico://received/${panicEventId}` : '';
    const camo = triggerMode === 'CAMOUFLAGE' ? ' Titular em modo camuflado.' : '';
    return `${subject}: ${ownerName ?? 'Uma pessoa'} acionou um evento de ${kind}. Sem resp. em ${slaSeconds}s.${camo}${linkPart} Abra o app.`;
  }

  private async processVoiceEscalation(
    panicEventId: string,
    eventType: string,
    createdAt: Date,
    ownerName: string | null,
    ownerUserId: string,
    settings: AppSettings,
    triggerMode?: string | null,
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
        triggerMode,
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