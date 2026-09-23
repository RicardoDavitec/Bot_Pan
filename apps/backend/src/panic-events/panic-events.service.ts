import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Subject } from 'rxjs';
import { resolveEmergencyContactPhone } from '../common/phone.util';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { EmergencyExpoPushService } from '../notifications/emergency-expo-push.service';
import { SmsNotificationService } from '../notifications/sms-notification.service';
import { CreatePanicEventDto, CreateSubEventDto } from './dto';
import { PanicEventRoomService } from './panic-event-room.service';
import { composePublicCode, yymmddPrefix } from './panic-event-code';

const panicEventSelect = {
  id: true,
  publicCode: true,
  userId: true,
  deviceId: true,
  createdAt: true,
  subEvent: true,
  status: true,
  recognizedAt: true,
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
  audioUrl: true,
  audioDurationS: true,
  addressStreet: true,
  addressNeighborhood: true,
  addressCity: true,
  addressState: true,
  locationTrail: true,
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

@Injectable()
export class PanicEventsService {
  private readonly logger = new Logger(PanicEventsService.name);
  readonly events$ = new Subject<Record<string, unknown>>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly smsNotificationService: SmsNotificationService,
    private readonly emergencyExpoPush: EmergencyExpoPushService,
    private readonly room: PanicEventRoomService,
  ) {}

  async create(userId: string, dto: CreatePanicEventDto, audioUrl?: string) {
    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { supportOnly: true, role: true, service: true },
    });
    if (currentUser?.role === 'CUIDADOR') {
      throw new ForbiddenException(
        'Perfil de cuidador nao pode acionar eventos de panico ou saude.',
      );
    }
    if (currentUser?.supportOnly) {
      throw new ForbiddenException(
        'Perfil de contato de apoio nao pode acionar eventos de panico ou saude.',
      );
    }

    const linkedAsContact = await this.prisma.emergencyContact.findFirst({
      where: { contactUserId: userId, leftAt: null },
      select: { id: true },
    });
    if (linkedAsContact) {
      throw new ForbiddenException(
        'Usuario cadastrado como contato de apoio nao pode acionar eventos proprios.',
      );
    }

    // Rejeitar capturedAt no futuro (tolerância de 60 s para desvio de relógio entre dispositivos)
    const capturedAtMs = new Date(dto.capturedAt).getTime();
    if (capturedAtMs > Date.now() + 60_000) {
      const diffS = Math.round((capturedAtMs - Date.now()) / 1000);
      this.logger.warn(
        `create: userId=${userId} capturedAt no futuro (+${diffS}s) — evento rejeitado`,
      );
      throw new BadRequestException(
        `capturedAt nao pode ser no futuro (recebido ${diffS}s a frente do servidor).`,
      );
    }

    const deviceContext = await this.resolveDeviceContext(userId, dto.deviceIdentifier);
    const normalizedEventType = this.normalizeEventType(dto.eventType);
    const normalizedTriggerMode = this.normalizeTriggerMode(dto.triggerMode);
    const normalizedRiskProfile = this.normalizeHealthRiskProfile(dto.healthRiskProfile);

    const isHealthEvent =
      normalizedEventType === 'HEALTH' ||
      normalizedTriggerMode === 'HEALTH' ||
      !!normalizedRiskProfile ||
      !!deviceContext?.healthModeEnabled;

    const hintedType = isHealthEvent ? 'HEALTH' : 'PANIC';
    const eventType =
      currentUser?.service === 'HEALTH'
        ? 'HEALTH'
        : currentUser?.service === 'BOTH'
          ? hintedType
          : 'PANIC';
    const triggerMode = normalizedTriggerMode ?? (eventType === 'HEALTH' ? 'HEALTH' : 'DEFAULT');
    const healthRiskProfile =
      eventType === 'HEALTH'
        ? normalizedRiskProfile ?? this.normalizeHealthRiskProfile(deviceContext?.healthRiskProfile) ?? null
        : null;
    const deviceId = deviceContext?.id ?? null;

    const publicCode = await this.allocatePublicCode();
    const panicEvent = await this.prisma.panicEvent.create({
      data: {
        publicCode,
        userId,
        deviceId,
        subEvent: 0,
        status: 'OPEN',
        eventType,
        triggerMode,
        healthRiskProfile,
        latitude: dto.latitude,
        longitude: dto.longitude,
        accuracyM: dto.accuracyM,
        capturedAt: new Date(dto.capturedAt),
        audioUrl: audioUrl ?? dto.audioUrl,
        audioDurationS: dto.audioDurationS ?? 30,
        addressStreet: dto.addressStreet,
        addressNeighborhood: dto.addressNeighborhood,
        addressCity: dto.addressCity,
        addressState: dto.addressState,
        locationTrail: [{ latitude: dto.latitude, longitude: dto.longitude, capturedAt: dto.capturedAt }],
      },
      select: panicEventSelect,
    });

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
      },
    });

    // Disparo de notificação é best-effort: falha de push não invalida a criação do evento.
    this.notifyEmergencyContacts(userId, panicEvent).catch((error: unknown) => {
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

  private async notifyEmergencyContacts(
    ownerUserId: string,
    panicEvent: any, // PanicEvent with id, eventType, latitude, longitude, addressStreet, etc.
  ) {
    const owner = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
      select: { name: true, phone: true },
    });

    const contacts = await this.prisma.emergencyContact.findMany({
      where: {
        userId: ownerUserId,
        leftAt: null,
      },
      select: {
        id: true,
        name: true,
        cpf: true,
        phone: true,
        email: true,
        contactUserId: true,
      },
    });

    if (contacts.length === 0) {
      this.logger.log(`Evento ${panicEvent.id} sem contatos de emergencia para notificar`);
      return;
    }

    const unresolvedCpfs = Array.from(new Set(contacts.filter((c) => !c.contactUserId).map((c) => c.cpf)));
    const unresolvedEmails = Array.from(new Set(contacts.filter((c) => !c.contactUserId).map((c) => c.email)));
    const explicitContactUserIds = Array.from(
      new Set(contacts.map((c) => c.contactUserId).filter((id): id is string => !!id)),
    );

    this.logger.debug(
      `notifyEmergencyContacts: owner=${ownerUserId} contactsCount=${contacts.length} explicitContactUserIds=${explicitContactUserIds.length}`,
    );

    const [linkedUsers, contactUsers] = await Promise.all([
      unresolvedCpfs.length > 0 || unresolvedEmails.length > 0
        ? this.prisma.user.findMany({
            where: {
              OR: [
                ...(unresolvedCpfs.length > 0 ? [{ cpf: { in: unresolvedCpfs } }] : []),
                ...(unresolvedEmails.length > 0 ? [{ email: { in: unresolvedEmails } }] : []),
              ],
            },
            select: { id: true, cpf: true, email: true, phone: true },
          })
        : Promise.resolve([]),
      explicitContactUserIds.length > 0
        ? this.prisma.user.findMany({
            where: { id: { in: explicitContactUserIds } },
            select: { id: true, cpf: true, email: true, phone: true },
          })
        : Promise.resolve([]),
    ]);

    const usersById = new Map<string, { id: string; cpf: string; email: string; phone: string | null }>();
    for (const user of [...linkedUsers, ...contactUsers]) {
      usersById.set(user.id, user);
    }

    const userIdByCpf = new Map([...usersById.values()].map((u) => [u.cpf, u.id]));
    const userIdByEmail = new Map([...usersById.values()].map((u) => [u.email, u.id]));

    const contactResolutions = contacts.map((c) => ({
      contactId: c.id,
      contactName: c.name,
      contactPhone: c.phone,
      resolvedUserId: c.contactUserId ?? userIdByCpf.get(c.cpf) ?? userIdByEmail.get(c.email) ?? null,
    }));

    const unresolvedContacts = contactResolutions.filter((c) => !c.resolvedUserId || c.resolvedUserId === ownerUserId);
    if (unresolvedContacts.length > 0) {
      await Promise.all(
        unresolvedContacts.map((c) =>
          this.prisma.panicNotificationLog.create({
            data: {
              panicEventId: panicEvent.id,
              targetToken: `contact:${c.contactId}`,
              targetContactId: c.contactId,
              attemptType: 'CONTACT_RESOLUTION',
              success: false,
              error: 'contact_not_linked_to_user',
            },
          }),
        ),
      );
    }

    const contactUserIds = Array.from(
      new Set(
        contactResolutions
          .map((c) => c.resolvedUserId)
          .filter((id): id is string => !!id && id !== ownerUserId),
      ),
    );

    const linkedUserPhones = new Map(
      [...usersById.values()]
        .map((u) => [u.id, u.phone] as const)
        .filter((entry): entry is [string, string] => !!entry[1]?.trim()),
    );

    const immediateSmsMessage = this.buildImmediateSmsMessage(panicEvent.eventType, owner?.name, panicEvent.id);
    const smsAttemptedPhones = new Set<string>();
    const escalationLogs = (this.prisma as any).panicEscalationLog;

    // Envio imediato de SMS em paralelo ao push para cobrir contatos com app offline.
    for (const contact of contactResolutions) {
      if (contact.resolvedUserId === ownerUserId) continue;

      const linkedUserPhone = contact.resolvedUserId
        ? linkedUserPhones.get(contact.resolvedUserId) ?? null
        : null;
      const candidatePhone = resolveEmergencyContactPhone(contact.contactPhone, linkedUserPhone);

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
              sourceLinkedUserPhone: linkedUserPhone,
            },
          },
        });
        continue;
      }

      const dedupeKey = `${contact.resolvedUserId ?? contact.contactId}:${candidatePhone}`;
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
            contactName: contact.contactName,
            sourcePhone: contact.contactPhone ?? null,
            sourceLinkedUserPhone: linkedUserPhone,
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
            source: 'panic_event_create',
          },
          error: smsResult.ok ? null : smsResult.error ?? 'sms_send_failed',
        },
      });
    }

    // Mantem os contatos sincronizados quando usuario do contato foi encontrado por CPF/email.
    await Promise.all(
      contacts
        .filter((c) => !c.contactUserId)
        .map((c) => {
          const resolvedUserId = userIdByCpf.get(c.cpf) ?? userIdByEmail.get(c.email);
          if (!resolvedUserId || resolvedUserId === ownerUserId) return Promise.resolve();
          return this.prisma.emergencyContact.update({
            where: { id: c.id },
            data: { contactUserId: resolvedUserId },
          });
        }),
    );

    if (contactUserIds.length === 0) {
      this.logger.log(`Evento ${panicEvent.id} sem contatos vinculados a usuarios para push`);
      return;
    }

    const tokens = await this.prisma.deviceToken.findMany({
      where: {
        ownerType: 'USER',
        ownerId: { in: contactUserIds },
      },
      select: {
        ownerId: true,
        token: true,
        platform: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    const tokensByUserId = tokens.reduce((acc, tokenRow) => {
      const current = acc.get(tokenRow.ownerId) ?? [];
      current.push(tokenRow.token);
      acc.set(tokenRow.ownerId, current);
      return acc;
    }, new Map<string, string[]>());

    const linkedContactsWithoutToken = contactResolutions
      .filter((c) => !!c.resolvedUserId && c.resolvedUserId !== ownerUserId)
      .filter((c) => {
        const values = tokensByUserId.get(c.resolvedUserId as string) ?? [];
        return values.length === 0;
      });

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
      if (!latestExpoByUser.has(row.ownerId)) {
        latestExpoByUser.set(row.ownerId, row);
      }
    }
    const expoTokens = Array.from(latestExpoByUser.values());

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
        tokenRow.ownerId,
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
    const normalized = this.normalizeText(value);
    if (!normalized) return null;
    if (normalized === 'HEALTH' || normalized === 'SAUDE' || normalized === 'EMERGENCIA_SAUDE') {
      return 'HEALTH';
    }
    if (normalized === 'PANIC' || normalized === 'PANICO' || normalized === 'EMERGENCIA_PANICO') {
      return 'PANIC';
    }
    return null;
  }

  private normalizeTriggerMode(value?: string | null): 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH' | null {
    const normalized = this.normalizeText(value);
    if (!normalized) return null;
    if (normalized === 'DEFAULT') return 'DEFAULT';
    if (normalized === 'CAMOUFLAGE' || normalized === 'CAMUFLAGEM' || normalized === 'DISFARCE') {
      return 'CAMOUFLAGE';
    }
    if (normalized === 'HEALTH' || normalized === 'SAUDE') return 'HEALTH';
    return null;
  }

  private normalizeHealthRiskProfile(value?: string | null): 'LOW' | 'MEDIUM' | 'HIGH' | null {
    const normalized = this.normalizeText(value);
    if (!normalized) return null;
    if (normalized === 'LOW' || normalized === 'BAIXO') return 'LOW';
    if (normalized === 'MEDIUM' || normalized === 'MEDIO') return 'MEDIUM';
    if (normalized === 'HIGH' || normalized === 'ALTO') return 'HIGH';
    return null;
  }

  private normalizeText(value?: string | null): string | null {
    if (!value) return null;
    const normalized = value
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '_');
    return normalized || null;
  }

  private buildImmediateSmsMessage(eventType: string, ownerName?: string | null, panicEventId?: string) {
    const linkPart = panicEventId ? ` Acesse: botaodopanico://received/${panicEventId}` : '';
    if (eventType === 'HEALTH') {
      return `Alerta de saude: ${ownerName ?? 'Uma pessoa'} acionou um evento de saude.${linkPart} Abra o app.`;
    }
    return `Alerta de panico: ${ownerName ?? 'Uma pessoa'} acionou um evento de panico.${linkPart} Abra o app.`;
  }

  async markAsRead(contactUserId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: { id: true, userId: true, status: true, eventType: true, triggerMode: true },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: panicEvent.userId,
        contactUserId,
        leftAt: null,
      },
      select: { id: true, name: true },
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

    const shouldAcknowledge = panicEvent.status === 'OPEN';

    const updatedEvent = await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        // Contato visualizou o evento: sai de OPEN para ACKNOWLEDGED (sem fechar o evento).
        status: shouldAcknowledge ? 'ACKNOWLEDGED' : panicEvent.status,
        recognizedAt: shouldAcknowledge ? now : undefined,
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

    // Atualiza painel ao vivo (SSE) para refletir ACKNOWLEDGED/leituras em tempo real.
    this.emitLiveEvent(updatedEvent);

    // Push reverso ao dono do evento: notifica que o contato reconheceu o alerta.
    this.notifyOwnerOfReadReceipt(panicEvent.userId, contact.name, panicEvent.triggerMode, panicEventId).catch(() => {});

    return receipt;
  }

    private async notifyOwnerOfReadReceipt(
      ownerUserId: string,
      contactName: string,
      triggerMode: string | null | undefined,
      panicEventId: string,
    ) {
      const ownerTokens = await this.prisma.deviceToken.findMany({
        where: { ownerType: 'USER', ownerId: ownerUserId },
        select: { token: true },
      });

      const expoTokens = ownerTokens
        .filter((t) => /^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/i.test(t.token))
        .map((t) => t.token);

      if (expoTokens.length === 0) return;

      const isCamouflage = triggerMode === 'CAMOUFLAGE';
      const title = isCamouflage ? 'Atualizacao do pedido' : 'Alerta reconhecido';
      const body = isCamouflage
        ? 'A sua pizza esta a caminho!'
        : `${contactName} reconheceu o seu alerta.`;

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
        recognizedAt: shouldAcknowledge ? now : undefined,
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

  async findReceived(contactUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: contactUserId },
      select: { role: true },
    });

    if (user?.role === 'CUIDADOR') {
      return this.findCaregiverReceived(contactUserId);
    }

    const ownerContacts = await this.prisma.emergencyContact.findMany({
      where: { contactUserId, leftAt: null },
      select: { userId: true },
    });

    const ownerIds = Array.from(new Set(ownerContacts.map((c) => c.userId)));
    if (ownerIds.length === 0) {
      return [];
    }

    return this.prisma.panicEvent.findMany({
      where: {
        userId: { in: ownerIds },
      },
      orderBy: { createdAt: 'desc' },
      select: panicEventSelectWithUser,
    });
  }

  private async findCaregiverReceived(caregiverUserId: string) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId: caregiverUserId },
      select: {
        active: true,
        healthUsers: { select: { healthUserId: true } },
      },
    });

    if (!profile?.active) {
      return [];
    }

    const healthUserIds = profile.healthUsers.map((link) => link.healthUserId);
    if (healthUserIds.length === 0) {
      return [];
    }

    return this.prisma.panicEvent.findMany({
      where: {
        userId: { in: healthUserIds },
        eventType: 'HEALTH',
      },
      orderBy: { createdAt: 'desc' },
      select: panicEventSelectWithUser,
    });
  }

  async findReceivedOne(contactUserId: string, panicEventId: string) {
    const panicEvent = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: panicEventSelectWithUser,
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    const viewer = await this.prisma.user.findUnique({
      where: { id: contactUserId },
      select: { role: true },
    });

    if (viewer?.role === 'CUIDADOR') {
      const caregiverLink = await this.prisma.caregiverHealthUser.findFirst({
        where: {
          healthUserId: panicEvent.userId,
          caregiverProfile: {
            userId: contactUserId,
            active: true,
          },
        },
        select: { id: true },
      });

      if (!caregiverLink || panicEvent.eventType !== 'HEALTH') {
        throw new NotFoundException('Evento de emergencia nao encontrado');
      }

      return panicEvent;
    }

    const isLinkedContact = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: panicEvent.userId,
        contactUserId,
        leftAt: null,
      },
      select: { id: true },
    });

    if (!isLinkedContact) {
      // Nao expor que o evento existe para quem nao e contato vinculado.
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    return panicEvent;
  }

  async getCoContactsForReceivedEvent(contactUserId: string, panicEventId: string) {
    const panicEvent = await this.findReceivedOne(contactUserId, panicEventId);

    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: panicEvent.userId, leftAt: null },
      select: { id: true, name: true, phone: true, email: true, contactUserId: true },
      orderBy: { createdAt: 'asc' },
    });

    return contacts
      .filter((c) => c.contactUserId !== contactUserId)
      .map(({ id, name, phone, email }) => ({ id, name, phone, email }));
  }

  async getNotificationStatus(ownerUserId: string, panicEventId: string) {
    await this.ensureOwnedEvent(ownerUserId, panicEventId);

    const contacts = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, leftAt: null },
      select: {
        id: true,
        name: true,
        contactUserId: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const linkedUserIds = contacts
      .map((c) => c.contactUserId)
      .filter((id): id is string => !!id);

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

    return contacts.map((contact) => ({
      contactId: contact.id,
      contactName: contact.name,
      contactUserId: contact.contactUserId,
      received: !!contact.contactUserId,
      readAt: contact.contactUserId ? (readByUserId.get(contact.contactUserId) ?? null) : null,
    }));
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

    const capturedAtMs = new Date(dto.capturedAt).getTime();
    if (capturedAtMs > Date.now() + 60_000) {
      const diffS = Math.round((capturedAtMs - Date.now()) / 1000);
      throw new BadRequestException(
        `capturedAt nao pode ser no futuro (recebido ${diffS}s a frente do servidor).`,
      );
    }

    const updated = await this.prisma.panicEvent.update({
      where: { id },
      data: {
        subEvent: { increment: 1 },
        latitude: dto.latitude,
        longitude: dto.longitude,
        accuracyM: dto.accuracyM,
        capturedAt: new Date(dto.capturedAt),
        addressStreet: dto.addressStreet,
        addressNeighborhood: dto.addressNeighborhood,
        addressCity: dto.addressCity,
        addressState: dto.addressState,
        locationTrail: {
          push: [{ latitude: dto.latitude, longitude: dto.longitude, capturedAt: dto.capturedAt }],
        },
      },
      select: panicEventSelect,
    });

    this.emitLiveEvent(updated);

    return updated;
  }

  private async ensureOwnedEvent(userId: string, id: string) {
    const panicEvent = await this.prisma.panicEvent.findFirst({
      where: { id, userId },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    return panicEvent;
  }
  async updateAudio(userId: string, id: string, audioUrl: string) {
    await this.ensureOwnedEvent(userId, id);
    return this.prisma.panicEvent.update({
      where: { id },
      data: { audioUrl },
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
      select: { id: true, userId: true, status: true, createdAt: true },
    });

    if (!panicEvent) {
      throw new NotFoundException('Evento de pânico não encontrado');
    }

    // Valida que contactUserId é um contato autorizado do owner
    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: panicEvent.userId,
        contactUserId,
        leftAt: null,
      },
      select: { id: true, name: true },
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

    if (panicEvent.status === 'OPEN' && status === 'ACKNOWLEDGED') {
      await this.prisma.panicEvent.update({
        where: { id: panicEventId },
        data: {
          status: 'ACKNOWLEDGED',
          recognizedAt: now,
        },
      });
    }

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

    const updated = await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        status: 'IMPORTADO',
        samuProtocol: dto.samuProtocol.trim(),
        samuAttendanceId: dto.samuAttendanceId?.trim() || undefined,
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
  ): Array<{ latitude: number; longitude: number; capturedAt?: string }> {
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

  private async allocatePublicCode(): Promise<string> {
    const prefix = yymmddPrefix();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const count = await this.prisma.panicEvent.count({
        where: { publicCode: { startsWith: prefix } },
      });
      const code = composePublicCode(prefix, count + 1 + attempt);
      const taken = await this.prisma.panicEvent.findUnique({
        where: { publicCode: code },
        select: { id: true },
      });
      if (!taken) return code;
    }
    throw new BadRequestException('Nao foi possivel gerar o codigo do evento');
  }

  private emitLiveEvent(event: Record<string, unknown> | null | undefined) {
    if (!event) return;
    this.events$.next({
      ...event,
      locationTrail: this.normalizeLocationTrail(event.locationTrail),
    });
  }
}
