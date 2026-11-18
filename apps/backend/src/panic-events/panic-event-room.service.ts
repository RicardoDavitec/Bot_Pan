import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SamuCapabilitiesService } from '../integrations/samu/samu-capabilities.service';
import { SamuChatService } from '../integrations/samu/samu-chat.service';
import { CoverageGuardService } from '../coverage-level/coverage-guard.service';
import { canWriteRoom, orderedPair, ROOM_ACTIVE_STATUSES, ROOM_BODY_MAX } from './panic-event-room.rules';
import { isStaff } from '../auth/profile';
import {
  AUDIT_CAMOUFLAGE_CHAT_OPT_IN,
  CAMOUFLAGE_CHAT_OPT_IN_COPY,
  CAMOUFLAGE_CHAT_OPT_IN_VERSION,
  isTitularBlockedFromCamouflageChat,
} from './camouflage-chat-opt-in';
import { auditOrigin } from '../common/request-context';
import { Prisma } from '@prisma/client';

type Actor = { id: string; name: string; role: string };

@Injectable()
export class PanicEventRoomService {
  private readonly logger = new Logger(PanicEventRoomService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly capabilities: SamuCapabilitiesService,
    private readonly samuChat: SamuChatService,
    @Optional() private readonly coverageGuard?: CoverageGuardService,
  ) {}

  async seed(panicEventId: string) {
    const existing = await this.prisma.panicEventParticipant.count({ where: { panicEventId } });
    if (existing > 0) return;
    // F2.S140.P3 — sem chat no nível: não abre sala nova (graça = salas já semeadas).
    if (this.coverageGuard && !(await this.coverageGuard.has('chat'))) return;

    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        triggerMode: true,
        titularCamouflageChatOptInAt: true,
        user: { select: { roomToolEnabled: true, roomJoinEnabled: true } },
      },
    });
    if (!event || event.user.roomToolEnabled === false) return;

    const contacts = await this.prisma.emergencyContact.findMany({
      where: {
        userId: event.userId,
        status: 'ATIVO',
        contactUser: { roomJoinEnabled: true },
      },
      select: { contactUserId: true },
    });
    const caregivers = await this.prisma.caregiverHealthUser.findMany({
      where: {
        healthUserId: event.userId,
        caregiverProfile: { user: { role: 'CUIDADOR', roomJoinEnabled: true } },
      },
      select: { caregiverProfile: { select: { userId: true } } },
    });

    const rows: { panicEventId: string; userId: string; role: string }[] = [];
    // RN-045: titular em CAMOUFLAGE só entra após opt-in.
    const titularBlocked = isTitularBlockedFromCamouflageChat(event, event.userId);
    if (event.user.roomJoinEnabled !== false && !titularBlocked) {
      rows.push({ panicEventId, userId: event.userId, role: 'TITULAR' });
    }
    for (const contact of contacts) {
      if (contact.contactUserId !== event.userId) {
        rows.push({ panicEventId, userId: contact.contactUserId, role: 'CONTACT' });
      }
    }
    for (const link of caregivers) {
      const userId = link.caregiverProfile.userId;
      if (userId !== event.userId && !rows.some((row) => row.userId === userId)) {
        rows.push({ panicEventId, userId, role: 'CAREGIVER' });
      }
    }
    if (rows.length === 0) return;

    await this.prisma.panicEventParticipant.createMany({ data: rows, skipDuplicates: true });
  }

  async listRooms(userId: string) {
    const me = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { roomJoinEnabled: true, accountStatus: true },
    });
    if (me?.accountStatus !== 'ACTIVE' || me.roomJoinEnabled === false) return [];

    const chatOn = !this.coverageGuard || (await this.coverageGuard.has('chat'));
    const ownerIds = await this.ownerIdsFor(userId);
    const events = await this.prisma.panicEvent.findMany({
      where: {
        status: { in: [...ROOM_ACTIVE_STATUSES] },
        userId: { in: ownerIds },
        user: { roomToolEnabled: { not: false } },
        // Graça: sem capability chat, só salas já abertas/semeadas.
        ...(chatOn
          ? {}
          : {
              OR: [{ roomOpenedAt: { not: null } }, { roomParticipants: { some: {} } }],
            }),
      },
      select: {
        id: true,
        status: true,
        eventType: true,
        createdAt: true,
        roomOpenedAt: true,
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return events.map((event) => ({
      id: event.id,
      status: event.status,
      eventType: event.eventType,
      createdAt: event.createdAt,
      titularName: event.user.name,
      roomOpenedAt: event.roomOpenedAt,
    }));
  }

  async openRoom(userId: string, panicEventId: string) {
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        status: true,
        eventType: true,
        createdAt: true,
        roomOpenedAt: true,
        user: { select: { name: true, roomToolEnabled: true } },
      },
    });
    if (!event || event.user.roomToolEnabled === false) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }
    if (!canWriteRoom(event.status)) {
      throw new BadRequestException('Evento encerrado. A sala nao aceita novas mensagens.');
    }
    const actor = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, accountStatus: true },
    });
    if (actor?.accountStatus !== 'ACTIVE') throw new NotFoundException('Evento de emergencia nao encontrado');
    const operator = isStaff(actor);
    const owners = await this.ownerIdsFor(userId);
    if (!operator && !owners.includes(event.userId)) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    await this.seed(panicEventId);
    if (!event.roomOpenedAt) {
      const roomOpenedAt = new Date();
      await this.prisma.panicEvent.update({
        where: { id: panicEventId },
        data: { roomOpenedAt, roomOpenedByUserId: userId },
      });
      return {
        created: true,
        id: event.id,
        eventType: event.eventType,
        createdAt: event.createdAt,
        titularName: event.user.name,
        roomOpenedAt,
      };
    }
    return {
      created: false,
      id: event.id,
      eventType: event.eventType,
      createdAt: event.createdAt,
      titularName: event.user.name,
      roomOpenedAt: event.roomOpenedAt,
    };
  }

  async pendingRoomAlarms(userId: string, since: Date) {
    const actor = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, accountStatus: true },
    });
    if (actor?.accountStatus !== 'ACTIVE') return [];
    const operator = isStaff(actor);
    const owners = operator ? [] : await this.ownerIdsFor(userId);
    const rows = await this.prisma.panicEvent.findMany({
      where: {
        roomOpenedAt: { gt: since },
        status: { in: [...ROOM_ACTIVE_STATUSES] },
        NOT: { roomOpenedByUserId: userId },
        ...(operator ? {} : { userId: { in: owners } }),
      },
      select: {
        id: true,
        eventType: true,
        createdAt: true,
        roomOpenedAt: true,
        user: { select: { name: true } },
      },
      orderBy: { roomOpenedAt: 'asc' },
      take: 10,
    });
    return rows.map((event) => ({
      id: event.id,
      eventType: event.eventType,
      createdAt: event.createdAt,
      titularName: event.user.name,
      roomOpenedAt: event.roomOpenedAt,
    }));
  }

  async getRoom(userId: string, panicEventId: string) {
    const access = await this.access(userId, panicEventId);
    await this.pullSamu(access.event, userId);
    const messages = await this.prisma.panicEventRoomMessage.findMany({
      where: { panicEventId, channel: 'GROUP' },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    return {
      eventId: panicEventId,
      status: access.event.status,
      writable: canWriteRoom(access.event.status),
      selfUserId: userId,
      participants: access.participants,
      messages: messages.map(this.mapMessage),
    };
  }

  async postGroup(userId: string, panicEventId: string, body: string) {
    const access = await this.access(userId, panicEventId);
    this.assertWritable(access.event.status);
    await this.assertTitularCamouflageChat(userId, panicEventId);
    const text = this.cleanBody(body);
    const created = await this.prisma.panicEventRoomMessage.create({
      data: {
        panicEventId,
        authorUserId: userId,
        authorRole: access.self.role,
        authorName: access.actor.name,
        body: text,
        channel: 'GROUP',
      },
    });
    await this.pushSamu(access.event, access.actor, created.id, text);
    return this.mapMessage(created);
  }

  async getPair(userId: string, panicEventId: string, peerUserId: string) {
    const access = await this.access(userId, panicEventId);
    const [low, high] = this.assertPair(access, peerUserId);
    const messages = await this.prisma.panicEventRoomMessage.findMany({
      where: { panicEventId, channel: 'PAIR', pairLowUserId: low, pairHighUserId: high },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    const peer = access.participants.find((item) => item.userId === peerUserId);
    return {
      eventId: panicEventId,
      peerUserId,
      peerName: peer?.name ?? 'Participante',
      writable: canWriteRoom(access.event.status),
      selfUserId: userId,
      messages: messages.map(this.mapMessage),
    };
  }

  async postPair(userId: string, panicEventId: string, peerUserId: string, body: string) {
    const access = await this.access(userId, panicEventId);
    this.assertWritable(access.event.status);
    await this.assertTitularCamouflageChat(userId, panicEventId);
    const [low, high] = this.assertPair(access, peerUserId);
    const text = this.cleanBody(body);
    const created = await this.prisma.panicEventRoomMessage.create({
      data: {
        panicEventId,
        authorUserId: userId,
        authorRole: access.self.role,
        authorName: access.actor.name,
        body: text,
        channel: 'PAIR',
        pairLowUserId: low,
        pairHighUserId: high,
      },
    });
    return this.mapMessage(created);
  }

  /** F2.S140.P4 — titular registra ciência e passa a poder escrever na sala camuflada. */
  async optInCamouflageChat(userId: string, panicEventId: string, acknowledgeRisk: boolean) {
    if (acknowledgeRisk !== true) {
      throw new BadRequestException({
        code: 'CAMOUFLAGE_CHAT_ACK_REQUIRED',
        message: CAMOUFLAGE_CHAT_OPT_IN_COPY,
        requireAcknowledgeRisk: true,
        version: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
      });
    }
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        status: true,
        triggerMode: true,
        titularCamouflageChatOptInAt: true,
      },
    });
    if (!event) throw new NotFoundException('Evento de emergencia nao encontrado');
    if (event.userId !== userId) {
      throw new ForbiddenException('Somente o titular do evento pode liberar o chat em camuflagem.');
    }
    if (event.triggerMode !== 'CAMOUFLAGE') {
      throw new BadRequestException('Opt-in de chat em camuflagem só se aplica a eventos CAMOUFLAGE.');
    }
    if (!(ROOM_ACTIVE_STATUSES as readonly string[]).includes(event.status)) {
      throw new BadRequestException('Evento encerrado não permite opt-in de chat.');
    }

    const now = new Date();
    await this.prisma.panicEvent.update({
      where: { id: panicEventId },
      data: {
        titularCamouflageChatOptInAt: event.titularCamouflageChatOptInAt ?? now,
        titularCamouflageChatOptInVersion: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
      },
    });
    await this.prisma.panicEventParticipant.upsert({
      where: { panicEventId_userId: { panicEventId, userId } },
      create: { panicEventId, userId, role: 'TITULAR' },
      update: {},
    });
    await this.prisma.auditLog.create({
      data: {
        ...auditOrigin(),
        userId,
        action: AUDIT_CAMOUFLAGE_CHAT_OPT_IN,
        entityType: 'PanicEvent',
        entityId: panicEventId,
        metadata: {
          version: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
          acknowledgeRisk: true,
        } as Prisma.InputJsonValue,
      },
    });
    return {
      panicEventId,
      optedIn: true,
      version: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
      optedInAt: event.titularCamouflageChatOptInAt ?? now,
      copy: CAMOUFLAGE_CHAT_OPT_IN_COPY,
    };
  }

  private async assertTitularCamouflageChat(userId: string, panicEventId: string) {
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        userId: true,
        triggerMode: true,
        titularCamouflageChatOptInAt: true,
      },
    });
    if (!event) return;
    if (isTitularBlockedFromCamouflageChat(event, userId)) {
      throw new ForbiddenException({
        code: 'CAMOUFLAGE_CHAT_OPT_IN_REQUIRED',
        message: CAMOUFLAGE_CHAT_OPT_IN_COPY,
        version: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
        requireAcknowledgeRisk: true,
      });
    }
  }

  private async access(userId: string, panicEventId: string) {
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: {
        id: true,
        userId: true,
        status: true,
        samuAttendanceId: true,
        triggerMode: true,
        titularCamouflageChatOptInAt: true,
      },
    });
    if (!event) throw new NotFoundException('Evento de emergencia nao encontrado');
    const titular = await this.prisma.user.findUnique({
      where: { id: event.userId },
      select: { roomToolEnabled: true },
    });
    if (titular?.roomToolEnabled === false) {
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    await this.seed(panicEventId);
    const actor = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, role: true, accountStatus: true },
    });
    if (actor?.accountStatus !== 'ACTIVE') throw new NotFoundException('Evento de emergencia nao encontrado');

    let self = await this.prisma.panicEventParticipant.findUnique({
      where: { panicEventId_userId: { panicEventId, userId } },
    });
    if (!self && isStaff(actor)) {
      self = await this.prisma.panicEventParticipant.create({
        data: { panicEventId, userId, role: 'OPERATOR' },
      });
    }
    if (!self) {
      // RN-045: titular camuflado sem opt-in → 403 com ciência (não 404 genérico).
      if (isTitularBlockedFromCamouflageChat(event, userId)) {
        throw new ForbiddenException({
          code: 'CAMOUFLAGE_CHAT_OPT_IN_REQUIRED',
          message: CAMOUFLAGE_CHAT_OPT_IN_COPY,
          version: CAMOUFLAGE_CHAT_OPT_IN_VERSION,
          requireAcknowledgeRisk: true,
        });
      }
      throw new NotFoundException('Evento de emergencia nao encontrado');
    }

    const participants = await this.prisma.panicEventParticipant.findMany({
      where: { panicEventId },
      include: { user: { select: { id: true, name: true, roomJoinEnabled: true, roomPrivateEnabled: true } } },
      orderBy: { createdAt: 'asc' },
    });
    const visible = participants.filter(
      (row) => row.role === 'OPERATOR' || row.user.roomJoinEnabled !== false,
    );
    const selfRow = visible.find((row) => row.userId === userId);

    return {
      event,
      actor,
      self,
      selfPrivateOk: selfRow ? selfRow.role === 'OPERATOR' || selfRow.user.roomPrivateEnabled !== false : false,
      participants: visible.map((row) => ({
        userId: row.user.id,
        name: row.user.name,
        role: row.role,
        privateOk: row.role === 'OPERATOR' || row.user.roomPrivateEnabled !== false,
      })),
    };
  }

  private assertWritable(status: string) {
    if (!canWriteRoom(status)) {
      throw new BadRequestException('Evento encerrado. A sala nao aceita novas mensagens.');
    }
  }

  private assertPair(
    access: {
      participants: { userId: string; privateOk?: boolean }[];
      actor: Actor;
      selfPrivateOk?: boolean;
    },
    peerUserId: string,
  ): [string, string] {
    if (!peerUserId || peerUserId === access.actor.id) {
      throw new BadRequestException('Escolha outra pessoa da sala');
    }
    const peer = access.participants.find((item) => item.userId === peerUserId);
    if (!peer) {
      throw new ForbiddenException('Pessoa fora da sala deste evento');
    }
    if (peer.privateOk === false || access.selfPrivateOk === false) {
      throw new ForbiddenException('Conversa privada nao permitida');
    }
    return orderedPair(access.actor.id, peerUserId);
  }

  private cleanBody(body: string) {
    const text = body.trim();
    if (!text) throw new BadRequestException('Mensagem vazia');
    if (text.length > ROOM_BODY_MAX) throw new BadRequestException('Mensagem muito longa');
    return text;
  }

  private mapMessage(row: {
    id: string;
    body: string;
    authorUserId: string | null;
    authorRole: string;
    authorName: string;
    createdAt: Date;
    channel?: string;
  }) {
    return {
      id: row.id,
      body: row.body,
      authorUserId: row.authorUserId,
      authorRole: row.authorRole,
      authorName: row.authorName,
      createdAt: row.createdAt,
    };
  }

  private async ownerIdsFor(userId: string) {
    const ids = new Set<string>([userId]);
    const contacts = await this.prisma.emergencyContact.findMany({
      where: { contactUserId: userId, status: 'ATIVO' },
      select: { userId: true },
    });
    for (const contact of contacts) ids.add(contact.userId);
    const profile = await this.prisma.caregiverProfile.findFirst({
      where: { userId, user: { role: 'CUIDADOR' } },
      select: { healthUsers: { select: { healthUserId: true } } },
    });
    for (const link of profile?.healthUsers ?? []) ids.add(link.healthUserId);
    return [...ids];
  }

  private async chatEnabled() {
    const caps = await this.capabilities.getCapabilities();
    return Boolean(caps.features.chat);
  }

  private async pushSamu(
    event: { id: string; samuAttendanceId: string | null },
    actor: Actor,
    localId: string,
    body: string,
  ) {
    if (!event.samuAttendanceId || !(await this.chatEnabled())) return;
    try {
      const remote = await this.samuChat.post(actor.id, {
        attendanceId: event.samuAttendanceId,
        body,
      });
      await this.prisma.panicEventRoomMessage.update({
        where: { id: localId },
        data: { samuMessageId: remote.id },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Sala ${event.id} sem espelho SAMU: ${message}`);
    }
  }

  private async pullSamu(event: { id: string; samuAttendanceId: string | null }, actorId: string) {
    if (!event.samuAttendanceId || !(await this.chatEnabled())) return;
    try {
      const remote = await this.samuChat.list(actorId, event.samuAttendanceId);
      const known = await this.prisma.panicEventRoomMessage.findMany({
        where: { panicEventId: event.id, channel: 'GROUP' },
        select: { id: true, body: true, authorName: true, samuMessageId: true, createdAt: true },
      });
      const knownIds = new Set(known.map((row) => row.samuMessageId).filter(Boolean));
      for (const message of remote) {
        if (knownIds.has(message.id)) continue;
        const pending = known.find(
          (row) =>
            !row.samuMessageId &&
            row.body === message.body &&
            Math.abs(row.createdAt.getTime() - new Date(message.createdAt).getTime()) < 120_000,
        );
        if (pending) {
          await this.prisma.panicEventRoomMessage.update({
            where: { id: pending.id },
            data: { samuMessageId: message.id },
          });
          knownIds.add(message.id);
          continue;
        }
        await this.prisma.panicEventRoomMessage.create({
          data: {
            panicEventId: event.id,
            authorRole: 'SAMU',
            authorName: message.authorLabel || 'SAMU',
            body: message.body,
            channel: 'GROUP',
            samuMessageId: message.id,
            createdAt: new Date(message.createdAt),
          },
        });
        knownIds.add(message.id);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Sala ${event.id} sem leitura SAMU: ${message}`);
    }
  }
}
