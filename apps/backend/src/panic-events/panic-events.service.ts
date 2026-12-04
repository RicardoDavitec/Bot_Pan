import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { MODO_ACIONAMENTO, PERFIL_RISCO, TIPO_EVENTO, traduzirTermo } from '../common/termos-ptbr';
import { hasAudioConsent } from '../privacy/audio-consent';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { resolveEmergencyContactPhone } from '../common/phone.util';
import { PrismaService } from '../prisma/prisma.service';
import { canTriggerOwnAlert, isCuidador } from '../auth/profile';
import { AuditService } from '../audit/audit.service';
import { EmergencyExpoPushService } from '../notifications/emergency-expo-push.service';
import { SmsNotificationService } from '../notifications/sms-notification.service';
import { WebPushService } from '../notifications/web-push.service';
import { CreatePanicEventDto, CreateSubEventDto } from './dto';
import { PanicEventRoomService } from './panic-event-room.service';
import {
  composePublicCode,
  contingencyPublicCode,
  MAX_DAILY_SEQ,
  yymmddPrefix,
} from './panic-event-code';
import { ClockSkewResult, resolveCapturedAt } from './clock-skew.util';
import { deriveContactDelivery } from './notification-delivery.util';
import { assessCoherence } from './geo-coherence.util';
import { panicAudioApiPath } from './panic-audio.paths';
import { LiveEventBusService } from './live-event-bus.service';
import { ConfigAdminService } from '../admin/config.service';
import { clampAudioDurationS, defaultAudioDurationS, type TrailSource } from '../config/panic.config';
import { isSelfAlertRecipient, samePhone } from './self-alert-recipients';
import { camouflageResponderSuffix } from './camouflage-notice';
import { panicAlertSmsSuffix } from '../notifications/panic-alert-link';
import { CoverageGuardService } from '../coverage-level/coverage-guard.service';

const panicEventSelect = {
  id: true,
  publicCode: true,
  userId: true,
  triggeredByUserId: true,
  triggeredByRole: true,
  deviceId: true,
  createdAt: true,
  subEvent: true,
  status: true,
  acknowledgedAt: true,
  acknowledgedById: true,
  firstViewedAt: true,
  samuStatus: true,
  closedAt: true,
  eventType: true,
  triggerMode: true,
  healthRiskProfile: true,
  incidentSeverity: true,
  assistanceType: true,
  incidentOutcome: true,
  assistanceNotes: true,
  latitude: true,
  longitude: true,
  accuracyM: true,
  capturedAt: true,
  clockSkewS: true,
  audioUrl: true,
  audioDurationS: true,
  addressStreet: true,
  addressNeighborhood: true,
  addressCity: true,
  addressState: true,
  locationTrail: true,
  triggerLatitude: true,
  triggerLongitude: true,
  triggerAccuracyM: true,
  triggerCapturedAt: true,
  triggerAddressStreet: true,
  triggerAddressNeighborhood: true,
  triggerAddressCity: true,
  triggerAddressState: true,
  samuProtocol: true,
  samuAttendanceId: true,
} as const;

const panicEventSelectWithUser = {
  ...panicEventSelect,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          cpf: true,
          phone: true,
        },
      },
} as const;

/** S3.P1 (SUG-028): payload destinado a contato/cuidador. Sem cpf, sem email (LGPD art. 6o, III). */
const contactFacingSelect = {
  ...panicEventSelect,
  user: { select: { id: true, name: true, phone: true } },
} as const;

export const RECEIVED_PAGE_DEFAULT = 50;
export const RECEIVED_PAGE_MAX = 100;

export type ReceivedPage = { limit?: number; before?: Date };

/** RN-041: marco de acesso do contato = aceite do vinculo (ou criacao, em vinculos legados sem aceite). */
export function contactAccessSince(link: { acceptedAt: Date | null; createdAt: Date }): Date {
  return link.acceptedAt ?? link.createdAt;
}

@Injectable()
export class PanicEventsService {
  private readonly logger = new Logger(PanicEventsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly smsNotificationService: SmsNotificationService,
    private readonly emergencyExpoPush: EmergencyExpoPushService,
    private readonly room: PanicEventRoomService,
    @Optional() private readonly liveBus?: LiveEventBusService,
    @Optional() private readonly webPush?: WebPushService,
    @Optional() private readonly coverageGuard?: CoverageGuardService,
    @Optional() private readonly configAdmin?: ConfigAdminService,
  ) {}

  async create(userId: string, dto: CreatePanicEventDto, audioFilename?: string) {
    const actor = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, service: true, accountStatus: true },
    });
    const { ownerId, owner: currentUser, onBehalf } = await this.resolveTrigger(userId, actor, dto.onBehalfOfUserId);

    const skew = resolveCapturedAt(dto.capturedAt);
    if (skew.suspect) {
      this.logger.warn(`create: userId=${userId} clockSkewS=${skew.clockSkewS} (evento ACEITO)`);
    }

    const deviceContext = await this.resolveDeviceContext(userId, dto.deviceIdentifier);
    const normalizedEventType = this.normalizeEventType(dto.eventType);
    const normalizedTriggerMode = this.normalizeTriggerMode(dto.triggerMode);
    const normalizedRiskProfile = this.normalizeHealthRiskProfile(dto.healthRiskProfile);

    const isHealthEvent =
      normalizedEventType === 'HEALTH' ||
      normalizedTriggerMode === 'HEALTH' ||
      !!normalizedRiskProfile ||
      (!onBehalf && !!deviceContext?.healthModeEnabled);

    const hintedType = isHealthEvent ? 'HEALTH' : 'PANIC';
    const eventType =
      currentUser?.service === 'HEALTH'
        ? 'HEALTH'
        : currentUser?.service === 'BOTH'
          ? hintedType
          : 'PANIC';
    // F2.S140.P3 — novo HEALTH exige capability health (OPEN existentes seguem = graça).
    if (eventType === 'HEALTH' && this.coverageGuard) {
      await this.coverageGuard.require('health', userId);
    }
    // Camuflagem protege quem esta em perigo no proprio aparelho; acionamento por cuidador nunca e disfarcado.
    const requestedMode = onBehalf && normalizedTriggerMode === 'CAMOUFLAGE' ? undefined : normalizedTriggerMode;
    const triggerMode = requestedMode ?? (eventType === 'HEALTH' ? 'HEALTH' : 'DEFAULT');
    if (triggerMode === 'CAMOUFLAGE' && this.coverageGuard) {
      await this.coverageGuard.require('camouflage', userId);
    }
    const healthRiskInput = onBehalf ? null : deviceContext?.healthRiskProfile;
    const healthRiskProfile =
      eventType === 'HEALTH'
        ? normalizedRiskProfile ?? this.normalizeHealthRiskProfile(healthRiskInput) ?? null
        : null;
    const deviceId = deviceContext?.id ?? null;

    const configuredAudioS = defaultAudioDurationS(eventType, this.configAdmin?.read());
    const eventId = randomUUID();
    const panicEvent = await this.createWithPublicCode({
      id: eventId,
      userId: ownerId,
      triggeredByUserId: userId,
      triggeredByRole: actor?.role ?? null,
      deviceId,
      subEvent: 0,
      status: 'OPEN',
      eventType,
      triggerMode,
      healthRiskProfile,
      latitude: dto.latitude,
      longitude: dto.longitude,
      accuracyM: dto.accuracyM,
      capturedAt: skew.capturedAt,
      capturedAtDeviceRaw: skew.capturedAtDeviceRaw,
      clockSkewS: skew.clockSkewS,
      audioFilename: audioFilename ?? null,
      audioUrl: audioFilename ? panicAudioApiPath(eventId) : null,
      audioDurationS: clampAudioDurationS(dto.audioDurationS ?? configuredAudioS, configuredAudioS),
      addressStreet: dto.addressStreet,
      addressNeighborhood: dto.addressNeighborhood,
      addressCity: dto.addressCity,
      addressState: dto.addressState,
      triggerLatitude: dto.latitude,
      triggerLongitude: dto.longitude,
      triggerAccuracyM: dto.accuracyM,
      triggerCapturedAt: skew.capturedAt,
      triggerAddressStreet: dto.addressStreet,
      triggerAddressNeighborhood: dto.addressNeighborhood,
      triggerAddressCity: dto.addressCity,
      triggerAddressState: dto.addressState,
      locationTrail: [
        {
          latitude: dto.latitude,
          longitude: dto.longitude,
          accuracyM: dto.accuracyM,
          capturedAt: skew.capturedAt.toISOString(),
        },
      ],
    });

    if (skew.suspect) {
      await this.auditClockSkew(userId, panicEvent.id, skew);
    }

    await this.auditService.create(userId, {
      action: eventType === 'HEALTH' ? 'health_event_created' : 'panic_event_created',
      entityType: eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: panicEvent.id,
      metadata: {
        status: panicEvent.status,
        eventType: panicEvent.eventType,
        triggerMode: panicEvent.triggerMode,
        healthRiskProfile: panicEvent.healthRiskProfile,
        deviceId: panicEvent.deviceId,
        latitude: panicEvent.latitude,
        longitude: panicEvent.longitude,
        ...(onBehalf ? { ownerUserId: ownerId, triggeredByRole: actor?.role } : {}),
      },
    });

    // Disparo de notificação é best-effort: falha de push não invalida a criação do evento.
    this.notifyEmergencyContacts(ownerId, panicEvent).catch((error: unknown) => {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao notificar contatos do evento ${panicEvent.id}: ${msg}`);
    });

    // Emite evento para subscribers SSE
    this.emitLiveEvent(panicEvent);
    this.room.seed(panicEvent.id).catch((error: unknown) => {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao abrir a sala do evento ${panicEvent.id}: ${msg}`);
    });

    return panicEvent;
  }

  /**
   * RN-006 revisada por S4.P6 (decisao PO 15/10/2026): titular ativo aciona o proprio alerta; cuidador
   * ativo aciona SAUDE ou PANICO em nome de titular ativo a quem esta vinculado. O evento e do titular.
   */
  private async resolveTrigger(
    actorId: string,
    actor: { role: string; service: string | null; accountStatus: string } | null,
    onBehalfOfUserId?: string,
  ): Promise<{ ownerId: string; owner: { role: string; service: string | null; accountStatus: string } | null; onBehalf: boolean }> {
    if (!onBehalfOfUserId || onBehalfOfUserId === actorId) {
      if (!canTriggerOwnAlert(actor)) {
        throw new ForbiddenException(
          actor?.role === 'TITULAR' && actor.accountStatus === 'PENDING'
            ? 'Cadastro em analise. Em emergencia, ligue 190 (Policia) ou 192 (SAMU).'
            : 'Somente o perfil titular ativo pode acionar eventos de panico ou saude.',
        );
      }
      return { ownerId: actorId, owner: actor, onBehalf: false };
    }

    if (!isCuidador(actor) || actor?.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Somente cuidador ativo aciona em nome de um titular.');
    }
    const link = await this.prisma.caregiverHealthUser.findFirst({
      where: { healthUserId: onBehalfOfUserId, caregiverProfile: { userId: actorId } },
      select: { healthUser: { select: { role: true, service: true, accountStatus: true } } },
    });
    if (!link || !canTriggerOwnAlert(link.healthUser)) {
      throw new ForbiddenException(
        'Titular nao vinculado a este cuidador ou inativo. Em emergencia, ligue 190 (Policia) ou 192 (SAMU).',
      );
    }
    return { ownerId: onBehalfOfUserId, owner: link.healthUser, onBehalf: true };
  }

  private async notifyEmergencyContacts(
    ownerUserId: string,
    panicEvent: any, // PanicEvent with id, eventType, latitude, longitude, addressStreet, etc.
  ) {
    const owner = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
      select: { name: true, phone: true },
    });

    const links = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, status: 'ATIVO' },
      select: {
        id: true,
        displayName: true,
        contactUserId: true,
        contactUser: { select: { name: true, phone: true } },
      },
    });

    if (links.length === 0) {
      this.logger.log(`Evento ${panicEvent.id} sem contatos de emergencia para notificar`);
      return;
    }

    const alertLinks = links.filter((c) => {
      if (isSelfAlertRecipient(c.contactUserId, ownerUserId, panicEvent.triggeredByUserId)) return false;
      if (samePhone(c.contactUser.phone, owner?.phone)) return false;
      return true;
    });
    if (alertLinks.length === 0) {
      this.logger.log(`Evento ${panicEvent.id} sem contato externo: o proprio disparo nao recebe alarme`);
      return;
    }

    const contactResolutions = alertLinks.map((c) => ({
      contactId: c.id,
      contactName: c.displayName?.trim() || c.contactUser.name,
      contactPhone: c.contactUser.phone,
      resolvedUserId: c.contactUserId,
    }));
    const contactUserIds = Array.from(new Set(contactResolutions.map((c) => c.resolvedUserId)));

    this.logger.debug(
      `notifyEmergencyContacts: owner=${ownerUserId} contactsCount=${links.length}`,
    );

    const immediateSmsMessage = this.buildImmediateSmsMessage(
      panicEvent.eventType,
      owner?.name,
      panicEvent.id,
      panicEvent.triggerMode,
    );
    const smsAttemptedPhones = new Set<string>();
    const escalationLogs = (this.prisma as any).panicEscalationLog;

    // Envio imediato de SMS em paralelo ao push para cobrir contatos com app offline.
    for (const contact of contactResolutions) {
      const candidatePhone = resolveEmergencyContactPhone(contact.contactPhone, null);

      if (!candidatePhone) {
        await this.prisma.panicNotificationLog.create({
          data: {
            panicEventId: panicEvent.id,
            targetToken: `contact:${contact.contactId}`,
            targetUserId: contact.resolvedUserId,
            targetContactId: contact.contactId,
            attemptType: 'SMS_IMMEDIATE',
            success: false,
            error: 'sms_no_valid_phone',
            receiptDetails: {
              contactName: contact.contactName,
              sourcePhone: contact.contactPhone ?? null,
            },
          },
        });
        continue;
      }

      const dedupeKey = `${contact.resolvedUserId}:${candidatePhone}`;
      if (smsAttemptedPhones.has(dedupeKey)) continue;
      smsAttemptedPhones.add(dedupeKey);

      const smsResult = await this.smsNotificationService.sendSms({
        to: candidatePhone,
        message: immediateSmsMessage,
        panicEventId: panicEvent.id,
        eventType: panicEvent.eventType,
        contactId: contact.contactId,
      });

      await this.prisma.panicNotificationLog.create({
        data: {
          panicEventId: panicEvent.id,
          targetToken: `sms:${candidatePhone}`,
          targetUserId: contact.resolvedUserId,
          targetContactId: contact.contactId,
          attemptType: 'SMS_IMMEDIATE',
          success: smsResult.ok,
          error: smsResult.ok ? null : smsResult.error ?? 'sms_send_failed',
          receiptDetails: {
            providerMessageId: smsResult.providerMessageId ?? '',
            smsChannel: smsResult.channel ?? null,
            fallbackFrom: smsResult.fallbackFrom ?? null,
            contactName: contact.contactName,
            sourcePhone: contact.contactPhone ?? null,
          },
        },
      });

      await escalationLogs.create({
        data: {
          panicEventId: panicEvent.id,
          eventType: panicEvent.eventType,
          channel: 'SMS',
          stage: 'IMMEDIATE_SMS_ATTEMPT',
          targetContactId: contact.contactId,
          targetPhone: candidatePhone,
          slaSeconds: 0,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: smsResult.ok ? 'SENT' : 'FAILED',
          details: {
            contactName: contact.contactName,
            providerMessageId: smsResult.providerMessageId ?? '',
            smsChannel: smsResult.channel ?? null,
            fallbackFrom: smsResult.fallbackFrom ?? null,
            source: 'panic_event_create',
          },
          error: smsResult.ok ? null : smsResult.error ?? 'sms_send_failed',
        },
      });
    }

    const tokens = await this.prisma.deviceToken.findMany({
      where: { userId: { in: contactUserIds } },
      select: {
        userId: true,
        token: true,
        platform: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    const tokensByUserId = tokens.reduce((acc, tokenRow) => {
      const current = acc.get(tokenRow.userId) ?? [];
      current.push(tokenRow.token);
      acc.set(tokenRow.userId, current);
      return acc;
    }, new Map<string, string[]>());

    const linkedContactsWithoutToken = contactResolutions.filter(
      (c) => (tokensByUserId.get(c.resolvedUserId) ?? []).length === 0,
    );

    if (linkedContactsWithoutToken.length > 0) {
      await Promise.all(
        linkedContactsWithoutToken.map((c) =>
          this.prisma.panicNotificationLog.create({
            data: {
              panicEventId: panicEvent.id,
              targetToken: `user:${c.resolvedUserId}`,
              targetUserId: c.resolvedUserId,
              targetContactId: c.contactId,
              attemptType: 'TOKEN_LOOKUP',
              success: false,
              error: 'contact_user_without_device_token',
            },
          }),
        ),
      );
    }

    const latestExpoByUser = new Map<string, (typeof tokens)[number]>();
    for (const row of tokens) {
      if (!/^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/i.test(row.token)) continue;
      if (!latestExpoByUser.has(row.userId)) {
        latestExpoByUser.set(row.userId, row);
      }
    }
    const expoTokens = Array.from(latestExpoByUser.values());

    await this.webPush
      ?.sendPanicAlert({
        userIds: contactUserIds,
        panicEventId: panicEvent.id,
        eventType: panicEvent.eventType,
        triggerMode: panicEvent.triggerMode,
        ownerName: owner?.name,
        attemptType: 'WEB_PUSH',
      })
      .catch((error: unknown) => {
        const msg = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Web Push do evento ${panicEvent.id} falhou: ${msg}`);
      });

    if (expoTokens.length === 0) {
      this.logger.log(`Evento ${panicEvent.id} sem device tokens Expo nos contatos vinculados`);
      return;
    }

    // Formatar address completo
    const addressParts = [
      panicEvent.addressStreet,
      panicEvent.addressNeighborhood,
      panicEvent.addressCity,
      panicEvent.addressState,
    ].filter((part) => !!part);
    const formattedAddress = addressParts.join(', ');

    const pushEntries = expoTokens.flatMap((tokenRow) =>
      this.emergencyExpoPush.buildDualPushEntries(
        tokenRow.token,
        tokenRow.userId,
        tokenRow.platform,
        panicEvent,
        owner,
        formattedAddress,
      ),
    );
    this.logger.log(
      `notifyEmergencyContacts: enviando ${pushEntries.length} push(es) Expo (${expoTokens.length} contatos x2), canal=emergency-alerts-v3`,
    );

    await this.emergencyExpoPush.sendEntries(panicEvent.id, pushEntries);
  }

  private async resolveDeviceContext(userId: string, deviceIdentifier?: string) {
    if (deviceIdentifier) {
      const exactDevice = await this.prisma.device.findUnique({
        where: {
          userId_deviceIdentifier: {
            userId,
            deviceIdentifier,
          },
        },
        select: {
          id: true,
          healthModeEnabled: true,
          healthRiskProfile: true,
        },
      });

      if (exactDevice) return exactDevice;
    }

    return this.prisma.device.findFirst({
      where: { userId },
      orderBy: [{ lastSeenAt: 'desc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        healthModeEnabled: true,
        healthRiskProfile: true,
      },
    });
  }

  private normalizeEventType(value?: string | null): 'PANIC' | 'HEALTH' | null {
    return traduzirTermo(TIPO_EVENTO, value);
  }

  private normalizeTriggerMode(value?: string | null): 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH' | null {
    return traduzirTermo(MODO_ACIONAMENTO, value);
  }

  private normalizeHealthRiskProfile(value?: string | null): 'LOW' | 'MEDIUM' | 'HIGH' | null {
    return traduzirTermo(PERFIL_RISCO, value);
  }

  private buildImmediateSmsMessage(
    eventType: string,
    ownerName?: string | null,
    panicEventId?: string,
    triggerMode?: string | null,
  ) {
    const linkPart = panicAlertSmsSuffix(panicEventId);
    const camo = camouflageResponderSuffix(triggerMode);
    if (eventType === 'HEALTH') {
      return `Alerta de saude: ${ownerName ?? 'Uma pessoa'} acionou um evento de saude.${camo}${linkPart} Abra o app.`;
    }
    return `Alerta de panico: ${ownerName ?? 'Uma pessoa'} acionou um evento de panico.${camo}${linkPart} Abra o app.`;
  }

  async markAsRead(contactUserId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        status: true,
        eventType: true,
        triggerMode: true,
        firstViewedAt: true,
        firstViewedById: true,
      },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: panicEvent.userId,
        contactUserId,
        status: 'ATIVO',
      },
      select: { id: true, displayName: true, contactUser: { select: { name: true } } },
    });

    if (!contact) {
      throw new NotFoundException('Contato não autorizado para este evento');
    }

    const now = new Date();

    const receipt = await this.prisma.panicEventReadReceipt.upsert({
      where: {
        panicEventId_contactUserId: {
          panicEventId,
          contactUserId,
        },
      },
      create: {
        panicEventId,
        contactUserId,
        readAt: now,
      },
      update: {
        readAt: now,
      },
    });

    // S2.P1 (SUG-025): visualizar nao e reconhecer. Status intocado; so a primeira visualizacao.
    const updatedEvent = await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        firstViewedAt: panicEvent.firstViewedAt ?? now,
        firstViewedById: panicEvent.firstViewedById ?? contactUserId,
      },
      select: panicEventSelect,
    });

    await this.prisma.panicNotificationLog.create({
      data: {
        panicEventId,
        targetToken: `read-receipt:${contactUserId}`,
        targetUserId: contactUserId,
        targetContactId: contact.id,
        attemptType: 'READ_RECEIPT',
        receiptStatus: 'OK',
        receiptCheckedAt: now,
        success: true,
      },
    });

    await this.auditService.create(contactUserId, {
      action: panicEvent.eventType === 'HEALTH' ? 'health_event_read_by_contact' : 'panic_event_read_by_contact',
      entityType: panicEvent.eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: panicEventId,
      metadata: {
        ownerUserId: panicEvent.userId,
        readAt: now.toISOString(),
        statusAfterRead: updatedEvent.status,
      },
    });

    // Atualiza painel ao vivo (SSE) para refletir a visualizacao em tempo real.
    this.emitLiveEvent(updatedEvent);

    // Push reverso ao dono do evento: avisa que o contato visualizou o alerta.
    this.notifyOwnerOfReadReceipt(panicEvent.userId, contact.contactUser.name, panicEvent.triggerMode, panicEventId).catch(() => {});

    return receipt;
  }

    private async notifyOwnerOfReadReceipt(
      ownerUserId: string,
      contactName: string,
      triggerMode: string | null | undefined,
      panicEventId: string,
    ) {
      const ownerTokens = await this.prisma.deviceToken.findMany({
        where: { userId: ownerUserId },
        select: { token: true },
      });

      const expoTokens = ownerTokens
        .filter((t) => /^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/i.test(t.token))
        .map((t) => t.token);

      if (expoTokens.length === 0) return;

      const isCamouflage = triggerMode === 'CAMOUFLAGE';
      const title = isCamouflage ? 'Atualizacao do pedido' : 'Alerta visualizado';
      const body = isCamouflage
        ? 'A sua pizza esta a caminho!'
        : `${contactName} visualizou o seu alerta.`;

      const messages = expoTokens.map((token) => ({
        to: token,
        sound: 'default',
        title,
        body,
        data: { panicEventId, type: 'read_receipt' },
      }));

      try {
        await fetch('https://exp.host/--/api/v2/push/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(messages),
        });
      } catch (err) {
        this.logger.warn(
          `notifyOwnerOfReadReceipt: falha ao enviar push: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

  async acknowledgeByAdmin(adminUserId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: { id: true, userId: true, status: true, eventType: true },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    const now = new Date();
    const shouldAcknowledge = panicEvent.status === 'OPEN';

    const updatedEvent = await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        status: shouldAcknowledge ? 'ACKNOWLEDGED' : panicEvent.status,
        acknowledgedAt: shouldAcknowledge ? now : undefined,
        acknowledgedById: shouldAcknowledge ? adminUserId : undefined,
      },
      select: panicEventSelect,
    });

    await this.auditService.create(adminUserId, {
      action: panicEvent.eventType === 'HEALTH'
        ? 'health_event_acknowledged_by_admin'
        : 'panic_event_acknowledged_by_admin',
      entityType: panicEvent.eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: panicEvent.id,
      metadata: {
        ownerUserId: panicEvent.userId,
        statusBefore: panicEvent.status,
        statusAfter: updatedEvent.status,
      },
    });

    // Atualiza o painel ao vivo para refletir o status imediatamente.
    this.emitLiveEvent(updatedEvent);

    return {
      id: updatedEvent.id,
      status: updatedEvent.status,
    };
  }

  async findAll(userId: string) {
    return this.prisma.panicEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: panicEventSelect,
    });
  }

  async findReceived(viewerUserId: string, page: ReceivedPage = {}) {
    const take = Math.min(Math.max(Math.trunc(page.limit ?? RECEIVED_PAGE_DEFAULT), 1), RECEIVED_PAGE_MAX);
    const before = page.before && !Number.isNaN(page.before.getTime()) ? page.before : undefined;
    const viewer = await this.prisma.user.findUnique({
      where: { id: viewerUserId },
      select: { role: true },
    });

    const [asContact, asCaregiver] = await Promise.all([
      this.findContactReceived(viewerUserId, take, before),
      isCuidador(viewer) ? this.findCaregiverReceived(viewerUserId, take, before) : Promise.resolve([]),
    ]);

    const byId = new Map([...asContact, ...asCaregiver].map((e) => [e.id, e]));
    return [...byId.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, take);
  }

  private async findContactReceived(contactUserId: string, take: number, before?: Date) {
    const links = await this.prisma.emergencyContact.findMany({
      where: { contactUserId, status: 'ATIVO' },
      select: { userId: true, createdAt: true, acceptedAt: true },
    });
    if (links.length === 0) {
      return [];
    }

    return this.prisma.panicEvent.findMany({
      where: {
        OR: links.map((link) => ({
          userId: link.userId,
          createdAt: { gte: contactAccessSince(link), ...(before ? { lt: before } : {}) },
        })),
      },
      orderBy: { createdAt: 'desc' },
      take,
      select: contactFacingSelect,
    });
  }

  private async findCaregiverReceived(caregiverUserId: string, take: number, before?: Date) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId: caregiverUserId },
      select: { healthUsers: { select: { healthUserId: true } } },
    });

    const healthUserIds = profile?.healthUsers.map((link) => link.healthUserId) ?? [];
    if (healthUserIds.length === 0) {
      return [];
    }

    return this.prisma.panicEvent.findMany({
      where: {
        userId: { in: healthUserIds },
        eventType: 'HEALTH',
        ...(before ? { createdAt: { lt: before } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take,
      select: contactFacingSelect,
    });
  }

  async findReceivedOne(viewerUserId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: contactFacingSelect,
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    const link = await this.prisma.emergencyContact.findFirst({
      where: { userId: panicEvent.userId, contactUserId: viewerUserId, status: 'ATIVO' },
      select: { id: true, createdAt: true, acceptedAt: true },
    });
    if (link && new Date(panicEvent.createdAt).getTime() >= contactAccessSince(link).getTime()) {
      return panicEvent;
    }

    if (panicEvent.eventType === 'HEALTH') {
      const caregiverLink = await this.prisma.caregiverHealthUser.findFirst({
        where: {
          healthUserId: panicEvent.userId,
          caregiverProfile: { userId: viewerUserId, user: { role: 'CUIDADOR' } },
        },
        select: { id: true },
      });
      if (caregiverLink) {
        return panicEvent;
      }
    }

    // Nao expor que o evento existe para quem nao e contato/cuidador vinculado.
    throw new NotFoundException('Evento de emergencia nao encontrado');
  }

  /** Co-contatos do evento: só vínculos ATIVO e só o nome (RN-BP §6.1). */
  async getCoContactsForReceivedEvent(contactUserId: string, panicEventId: string) {
    const panicEvent = await this.findReceivedOne(contactUserId, panicEventId);

    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: panicEvent.userId, status: 'ATIVO', NOT: { contactUserId } },
      select: { id: true, contactUser: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return contacts.map((c) => ({ id: c.id, name: c.contactUser.name }));
  }

  async getNotificationStatus(ownerUserId: string, panicEventId: string) {
    await this.ensureOwnedEvent(ownerUserId, panicEventId);

    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, status: 'ATIVO' },
      select: {
        id: true,
        displayName: true,
        contactUserId: true,
        contactUser: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const linkedUserIds = contacts.map((c) => c.contactUserId);

    const readReceipts = linkedUserIds.length
      ? await this.prisma.panicEventReadReceipt.findMany({
          where: {
            panicEventId,
            contactUserId: { in: linkedUserIds },
          },
          select: {
            contactUserId: true,
            readAt: true,
          },
        })
      : [];

    const readByUserId = new Map(readReceipts.map((r) => [r.contactUserId, r.readAt]));

    const [logs, answers] = contacts.length
      ? await Promise.all([
          this.prisma.panicNotificationLog.findMany({
            where: {
              panicEventId,
              OR: [
                { targetContactId: { in: contacts.map((c) => c.id) } },
                { targetUserId: { in: linkedUserIds } },
              ],
            },
            select: { targetUserId: true, targetContactId: true, attemptType: true, success: true, error: true },
          }),
          this.prisma.panicEventAcknowledge.findMany({
            where: { panicEventId, contactUserId: { in: linkedUserIds } },
            select: { contactUserId: true, status: true },
          }),
        ])
      : [[], []];
    const answerByUserId = new Map(answers.map((a) => [a.contactUserId, a.status]));

    // S2.P2 (SUG-026): entrega derivada dos logs; `received` segue para APKs antigos, agora honesto.
    return contacts.map((contact) => {
      const readAt = readByUserId.get(contact.contactUserId) ?? null;
      const delivery = deriveContactDelivery(
        logs,
        { contactId: contact.id, contactUserId: contact.contactUserId },
        readAt,
      );
      return {
        contactId: contact.id,
        contactName: contact.displayName?.trim() || contact.contactUser.name,
        contactUserId: contact.contactUserId,
        received: delivery.deliveryStatus === 'DELIVERED',
        ...delivery,
        readAt,
        answer: answerByUserId.get(contact.contactUserId) ?? null,
      };
    });
  }

  async findOne(userId: string, id: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id, userId },
      select: panicEventSelect,
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    return panicEvent;
  }

  async close(userId: string, id: string) {
    const ownedEvent = await this.ensureOwnedEvent(userId, id);
    const now = new Date();

    const panicEvent = await this.prisma.panicEvent.update({
      where: { id },
      data: {
        status: 'CLOSED',
        closedAt: ownedEvent.closedAt ?? now,
      },
      select: panicEventSelect,
    });

    await this.auditService.create(userId, {
      action: panicEvent.eventType === 'HEALTH' ? 'health_event_closed' : 'panic_event_closed',
      entityType: panicEvent.eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: panicEvent.id,
      metadata: {
        status: panicEvent.status,
        eventType: panicEvent.eventType,
      },
    });

    return panicEvent;
  }

  async createSubEvent(userId: string, id: string, dto: CreateSubEventDto) {
    const ownedEvent = await this.ensureOwnedEvent(userId, id);

    if (ownedEvent.status === 'CLOSED') {
      throw new BadRequestException('Evento encerrado nao permite novo sub-evento.');
    }

    const skew = resolveCapturedAt(dto.capturedAt);
    if (skew.suspect) {
      this.logger.warn(`createSubEvent: event=${id} clockSkewS=${skew.clockSkewS} (rastro ACEITO)`);
    }

    // S2.P4 (SUG-031): Json nao aceita `push` do Prisma (gravava `{ push: [...] }` e perdia o rastro).
    // Anexo atomico no jsonb; trigger* nunca entram neste update.
    // S2.P5 (SUG-037): ponto incoerente (velocidade implicita > limite) e gravado e sinalizado.
    const coherence = assessCoherence(
      { latitude: ownedEvent.latitude, longitude: ownedEvent.longitude, capturedAt: ownedEvent.capturedAt },
      { latitude: dto.latitude, longitude: dto.longitude, capturedAt: skew.capturedAt },
    );
    const source: TrailSource = dto.source ?? 'LIVE';
    const point = {
      latitude: dto.latitude,
      longitude: dto.longitude,
      accuracyM: dto.accuracyM,
      capturedAt: skew.capturedAt.toISOString(),
      speedKmh: coherence.speedKmh,
      suspect: coherence.suspect,
      source,
    };
    // S4.P4 (SUG-021): ponto atrasado (fila offline) entra no rastro mas nao vira a posicao corrente.
    const stale = ownedEvent.capturedAt != null && skew.capturedAt.getTime() < ownedEvent.capturedAt.getTime();
    await this.prisma.$executeRaw`
      UPDATE "PanicEvent"
      SET "location_trail" =
        (CASE WHEN jsonb_typeof("location_trail") = 'array' THEN "location_trail" ELSE '[]'::jsonb END)
        || ${JSON.stringify([point])}::jsonb
      WHERE "id" = ${id}`;

    const updated = await this.prisma.panicEvent.update({
      where: { id },
      data: {
        subEvent: { increment: 1 },
        ...(stale
          ? {}
          : {
              latitude: dto.latitude,
              longitude: dto.longitude,
              accuracyM: dto.accuracyM,
              capturedAt: skew.capturedAt,
              capturedAtDeviceRaw: skew.capturedAtDeviceRaw,
              clockSkewS: skew.clockSkewS,
              addressStreet: dto.addressStreet,
              addressNeighborhood: dto.addressNeighborhood,
              addressCity: dto.addressCity,
              addressState: dto.addressState,
            }),
      },
      select: panicEventSelect,
    });

    if (skew.suspect) {
      await this.auditClockSkew(userId, id, skew);
    }
    if (coherence.suspect) {
      this.logger.warn(`createSubEvent: event=${id} speedKmh=${coherence.speedKmh} (ponto SUSPEITO, aceito)`);
    }
    await this.auditLocationUpdate(userId, id, updated.subEvent, point, skew.clockSkewS);

    this.emitLiveEvent(updated);

    return updated;
  }

  /** S2.P5 (SUG-037): cadeia de custodia do rastreio; best-effort como as demais auditorias do alerta. */
  private async auditLocationUpdate(
    userId: string,
    eventId: string,
    trackingUpdates: number,
    point: { latitude: number; longitude: number; accuracyM?: number; speedKmh: number | null; suspect: boolean },
    clockSkewS: number,
  ) {
    try {
      await this.auditService.create(userId, {
        action: 'panic_event_location_updated',
        entityType: 'PanicEvent',
        entityId: eventId,
        metadata: { trackingUpdates, ...point, clockSkewS },
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao auditar posicao do evento ${eventId}: ${msg}`);
    }
  }

  /** Auditoria best-effort: falha ao auditar nunca derruba o alerta já gravado. */
  private async auditClockSkew(userId: string, eventId: string, skew: ClockSkewResult) {
    try {
      await this.auditService.create(userId, {
        action: 'clock_skew_detected',
        entityType: 'PanicEvent',
        entityId: eventId,
        metadata: {
          clockSkewS: skew.clockSkewS,
          deviceRaw: skew.capturedAtDeviceRaw?.toISOString() ?? null,
          applied: skew.capturedAt.toISOString(),
        },
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao auditar desvio de relogio do evento ${eventId}: ${msg}`);
    }
  }

  /** Dono = titular do evento ou quem o acionou em nome dele (cuidador, S4.P6). */
  private async ensureOwnedEvent(userId: string, id: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id, OR: [{ userId }, { triggeredByUserId: userId }] },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    return panicEvent;
  }
  /** RN-014 (S4.P8): audio so e guardado com consentimento especifico de quem gravou. */
  async hasAudioConsent(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { audioConsentVersion: true, audioConsentAt: true, audioConsentRevokedAt: true },
    });
    return hasAudioConsent(user);
  }

  async updateAudio(userId: string, id: string, audioFilename: string) {
    await this.ensureOwnedEvent(userId, id);
    return this.prisma.panicEvent.update({
      where: { id },
      data: { audioFilename, audioUrl: panicAudioApiPath(id) },
      select: panicEventSelect,
    });
  }

  async findAllForAdmin(opts: { limit?: number; since?: Date; until?: Date }) {
    const safeLimit = Math.min(opts.limit ?? 50, 500);
    const where: Record<string, unknown> = {};
    if (opts.since || opts.until) {
      const createdAt: Record<string, Date> = {};
      if (opts.since) createdAt.gte = opts.since;
      if (opts.until) createdAt.lte = opts.until;
      where.createdAt = createdAt;
    }
    return this.prisma.panicEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: safeLimit,
      select: panicEventSelectWithUser,
    });
  }

  async acknowledgeAlert(contactUserId: string, panicEventId: string, status: 'ACKNOWLEDGED' | 'REJECTED' = 'ACKNOWLEDGED') {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        status: true,
        createdAt: true,
        eventType: true,
        acknowledgedById: true,
        samuStatus: true,
      },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    // Valida que contactUserId é um contato autorizado do owner
    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: panicEvent.userId,
        contactUserId,
        status: 'ATIVO',
      },
      select: { id: true },
    });

    if (!contact) {
      throw new ForbiddenException('Contato não autorizado para este evento');
    }

    const now = new Date();
    const responseTimeS = Math.round((now.getTime() - panicEvent.createdAt.getTime()) / 1000);

    // Registra o reconhecimento
    const acknowledge = await this.prisma.panicEventAcknowledge.upsert({
      where: {
        panicEventId_contactUserId: {
          panicEventId,
          contactUserId,
        },
      },
      create: {
        panicEventId,
        contactUserId,
        status,
        acknowledgedAt: now,
        responseTimeS,
      },
      update: {
        status,
        acknowledgedAt: now,
        responseTimeS,
      },
    });

    // S2.P1 (SUG-025): esta rota e a autoridade unica do contato sobre ACKNOWLEDGED.
    if (panicEvent.status === 'OPEN' && status === 'ACKNOWLEDGED') {
      await this.prisma.panicEvent.update({
        where: { id: panicEventId },
        data: {
          status: 'ACKNOWLEDGED',
          acknowledgedAt: now,
          acknowledgedById: contactUserId,
        },
      });
    }

    let escalated = false;
    if (status === 'REJECTED') {
      escalated = await this.handleContactRejection(panicEvent, contactUserId);
    }

    await this.auditService.create(contactUserId, {
      action: status === 'REJECTED' ? 'panic_event_rejected_by_contact' : 'panic_event_acknowledged_by_contact',
      entityType: panicEvent.eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: panicEventId,
      metadata: { ownerUserId: panicEvent.userId, responseTimeS, status, escalated },
    });

    // Notifica que houve reconhecimento
    const updatedEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: panicEventSelect,
    });

    this.emitLiveEvent(updatedEvent);

    return {
      id: acknowledge.id,
      panicEventId: acknowledge.panicEventId,
      contactUserId: acknowledge.contactUserId,
      status: acknowledge.status,
      acknowledgedAt: acknowledge.acknowledgedAt,
      responseTimeS: acknowledge.responseTimeS,
    };
  }

  /**
   * S2.P1: recusa sem nenhum outro contato reconhecendo devolve o evento a OPEN (se o reconhecimento
   * nao veio do operador) e escala ao operador. Retorna true quando escalou.
   */
  private async handleContactRejection(
    panicEvent: {
      id: string;
      status: string;
      eventType: string;
      acknowledgedById: string | null;
      samuStatus?: string | null;
    },
    contactUserId: string,
  ): Promise<boolean> {
    if (panicEvent.samuStatus === 'IMPORTED') return false;
    const otherAcks = await this.prisma.panicEventAcknowledge.count({
      where: { panicEventId: panicEvent.id, status: 'ACKNOWLEDGED', NOT: { contactUserId } },
    });
    if (otherAcks > 0) return false;

    if (panicEvent.status === 'ACKNOWLEDGED') {
      const byStaffOrOther = panicEvent.acknowledgedById !== null && panicEvent.acknowledgedById !== contactUserId;
      if (byStaffOrOther) return false;
      await this.prisma.panicEvent.update({
        where: { id: panicEvent.id },
        data: { status: 'OPEN', acknowledgedAt: null, acknowledgedById: null },
      });
    } else if (panicEvent.status !== 'OPEN') {
      return false;
    }

    await (this.prisma as any).panicEscalationLog.create({
      data: {
        panicEventId: panicEvent.id,
        eventType: panicEvent.eventType,
        channel: 'INTERNAL',
        stage: 'ALL_CONTACTS_REJECTED',
        slaSeconds: 0,
        scheduledFor: new Date(),
        executedAt: new Date(),
        status: 'READY_FOR_FALLBACK',
        details: { nextChannel: 'OPERATOR', reason: 'all_contacts_rejected', rejectedBy: contactUserId },
      },
    });
    this.logger.warn(`Evento ${panicEvent.id}: todos os contatos recusaram; escalado ao operador`);
    return true;
  }

  async markImportedBySamu(
    panicEventId: string,
    dto: { samuProtocol: string; samuAttendanceId?: string },
  ) {
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: { id: true, eventType: true, status: true, userId: true },
    });
    if (!event) {
      throw new NotFoundException('Evento nao encontrado');
    }

    // S2.P3 (SUG-027): importar e eixo SAMU; o status de atendimento so sobe (OPEN -> ACKNOWLEDGED)
    // e nunca apaga reconhecimento humano nem fecha a sala.
    const promote = event.status === 'OPEN';
    const updated = await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        samuStatus: 'IMPORTED',
        samuProtocol: dto.samuProtocol.trim(),
        samuAttendanceId: dto.samuAttendanceId?.trim() || undefined,
        ...(promote ? { status: 'ACKNOWLEDGED', acknowledgedAt: new Date() } : {}),
      },
      select: panicEventSelectWithUser,
    });

    const existingLog = await this.prisma.panicEscalationLog.findFirst({
      where: { panicEventId, channel: 'SAMU', stage: 'TARM_IMPORT' },
    });
    const details = {
      samuProtocol: dto.samuProtocol.trim(),
      samuAttendanceId: dto.samuAttendanceId?.trim() || null,
    };
    if (existingLog) {
      await this.prisma.panicEscalationLog.update({
        where: { id: existingLog.id },
        data: { status: 'DONE', executedAt: new Date(), details },
      });
    } else {
      await this.prisma.panicEscalationLog.create({
        data: {
          panicEventId,
          eventType: event.eventType,
          channel: 'SAMU',
          stage: 'TARM_IMPORT',
          slaSeconds: 0,
          scheduledFor: new Date(),
          executedAt: new Date(),
          status: 'DONE',
          details,
        },
      });
    }

    await this.auditService.create(event.userId, {
      action: 'SAMU_IMPORT',
      entityType: 'PanicEvent',
      entityId: panicEventId,
      metadata: details,
    });

    return updated;
  }

  private normalizeLocationTrail(
    value: unknown,
  ): Array<{ latitude: number; longitude: number; capturedAt?: string; suspect?: boolean; source?: unknown }> {
    if (value == null) return [];

    let candidate: unknown = value;
    if (typeof candidate === 'string') {
      try {
        candidate = JSON.parse(candidate);
      } catch {
        return [];
      }
    }

    const toPoint = (point: Record<string, unknown>) => ({
      latitude: Number(point.latitude),
      longitude: Number(point.longitude),
      capturedAt: typeof point.capturedAt === 'string' ? point.capturedAt : undefined,
      ...(point.suspect === true ? { suspect: true } : {}),
      ...(typeof point.source === 'string' ? { source: point.source } : {}),
    });

    const isPoint = (point: unknown): point is Record<string, unknown> => {
      if (!point || typeof point !== 'object') return false;
      const row = point as Record<string, unknown>;
      return Number.isFinite(Number(row.latitude)) && Number.isFinite(Number(row.longitude));
    };

    if (Array.isArray(candidate)) {
      return candidate.filter(isPoint).map(toPoint);
    }

    if (isPoint(candidate)) {
      return [toPoint(candidate)];
    }

    return [];
  }

  /** UPSERT atômico por dia: sem janela entre ler e incrementar; expurgo não faz a sequência regredir. */
  private async nextPublicCodeSeq(prefix: string): Promise<number> {
    const rows = await this.prisma.$queryRaw<{ seq: number }[]>`
      INSERT INTO panic_code_counter (prefix, seq) VALUES (${prefix}, 1)
      ON CONFLICT (prefix)
        DO UPDATE SET seq = panic_code_counter.seq + 1, updated_at = now()
      RETURNING seq`;
    return Number(rows[0]?.seq);
  }

  /**
   * S1.P7 (SUG-030): grava o evento com código público sem nunca perder o alerta. Sequência atômica;
   * colisão (P2002) ou estouro de 9999 vão para o código de contingência; em último caso, sem código.
   */
  private async createWithPublicCode(data: Omit<Prisma.PanicEventUncheckedCreateInput, 'publicCode'>) {
    const prefix = yymmddPrefix();
    const candidates: Array<() => Promise<string>> = [
      async () => {
        const seq = await this.nextPublicCodeSeq(prefix);
        return Number.isInteger(seq) && seq >= 1 && seq <= MAX_DAILY_SEQ
          ? composePublicCode(prefix, seq)
          : contingencyPublicCode(prefix);
      },
      async () => contingencyPublicCode(prefix),
      async () => contingencyPublicCode(prefix),
    ];

    for (const [attempt, nextCode] of candidates.entries()) {
      let publicCode: string | null = null;
      try {
        publicCode = await nextCode();
        return await this.prisma.panicEvent.create({ data: { ...data, publicCode }, select: panicEventSelect });
      } catch (error: unknown) {
        const code = (error as { code?: string } | null)?.code;
        if (publicCode && code !== 'P2002') throw error;
        this.logger.warn(
          `createWithPublicCode: ${publicCode ? `colisao em ${publicCode}` : 'contador indisponivel'} ` +
            `(tentativa ${attempt + 1}/${candidates.length})`,
        );
      }
    }

    this.logger.error('createWithPublicCode: evento gravado SEM codigo publico (contingencia final)');
    return this.prisma.panicEvent.create({ data: { ...data, publicCode: null }, select: panicEventSelect });
  }

  /** Republica o evento no painel ao vivo depois de mudanca feita fora deste servico. */
  async publishLive(id: string) {
    const event = await this.prisma.panicEvent.findUnique({ where: { id }, select: panicEventSelect });
    this.emitLiveEvent(event);
    return event;
  }

  private emitLiveEvent(event: Record<string, unknown> | null | undefined) {
    if (!event) return;
    void this.liveBus?.publish({
      ...event,
      locationTrail: this.normalizeLocationTrail(event.locationTrail),
    });
  }
}
