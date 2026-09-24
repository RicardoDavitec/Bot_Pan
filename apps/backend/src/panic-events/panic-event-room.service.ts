import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SamuCapabilitiesService } from '../integrations/samu/samu-capabilities.service';
import { SamuChatService } from '../integrations/samu/samu-chat.service';
import { canWriteRoom, orderedPair, ROOM_BODY_MAX } from './panic-event-room.rules';

type Actor = { id: string; name: string; role: string };

@Injectable()
export class PanicEventRoomService {
  private readonly logger = new Logger(PanicEventRoomService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly capabilities: SamuCapabilitiesService,
    private readonly samuChat: SamuChatService,
  ) {}

  async seed(panicEventId: string) {
    const existing = await this.prisma.panicEventParticipant.count({ where: { panicEventId } });
    if (existing > 0) return;

    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: { id: true, userId: true, user: { select: { roomToolEnabled: true, roomJoinEnabled: true } } },
    });
    if (!event || event.user.roomToolEnabled === false) return;

    const contacts = await this.prisma.emergencyContact.findMany({
      where: {
        userId: event.userId,
        leftAt: null,
        contactUserId: { not: null },
        contactUser: { roomJoinEnabled: true },
      },
      select: { contactUserId: true },
    });
    const caregivers = await this.prisma.caregiverHealthUser.findMany({
      where: {
        healthUserId: event.userId,
        caregiverProfile: { active: true, user: { roomJoinEnabled: true } },
      },
      select: { caregiverProfile: { select: { userId: true } } },
    });

    const rows: { panicEventId: string; userId: string; role: string }[] = [];
    if (event.user.roomJoinEnabled !== false) {
      rows.push({ panicEventId, userId: event.userId, role: 'TITULAR' });
    }
    for (const contact of contacts) {
      if (contact.contactUserId && contact.contactUserId !== event.userId) {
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
      select: { roomJoinEnabled: true, active: true },
    });
    if (!me?.active || me.roomJoinEnabled === false) return [];

    const ownerIds = await this.ownerIdsFor(userId);
    const events = await this.prisma.panicEvent.findMany({
      where: {
        status: { in: ['OPEN', 'ACKNOWLEDGED'] },
        userId: { in: ownerIds },
        user: { roomToolEnabled: { not: false } },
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
      select: { id: true, role: true, active: true },
    });
    if (!actor?.active) throw new NotFoundException('Evento de emergencia nao encontrado');
    const operator = actor.role === 'ADMIN' || actor.role === 'ADMIN_MASTER';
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
      select: { role: true, active: true },
    });
    if (!actor?.active) return [];
    const operator = actor.role === 'ADMIN' || actor.role === 'ADMIN_MASTER';
    const owners = operator ? [] : await this.ownerIdsFor(userId);
    const rows = await this.prisma.panicEvent.findMany({
      where: {
        roomOpenedAt: { gt: since },
        status: { in: ['OPEN', 'ACKNOWLEDGED'] },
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

  private async access(userId: string, panicEventId: string) {
    const event = await this.prisma.panicEvent.findUnique({
      where: { id: panicEventId },
      select: { id: true, userId: true, status: true, samuAttendanceId: true },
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
      select: { id: true, name: true, role: true, active: true },
    });
    if (!actor?.active) throw new NotFoundException('Evento de emergencia nao encontrado');

    let self = await this.prisma.panicEventParticipant.findUnique({
      where: { panicEventId_userId: { panicEventId, userId } },
    });
    if (!self && (actor.role === 'ADMIN' || actor.role === 'ADMIN_MASTER')) {
      self = await this.prisma.panicEventParticipant.create({
        data: { panicEventId, userId, role: 'OPERATOR' },
      });
    }
    if (!self) throw new NotFoundException('Evento de emergencia nao encontrado');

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
      where: { contactUserId: userId, leftAt: null },
      select: { userId: true },
    });
    for (const contact of contacts) ids.add(contact.userId);
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      select: { active: true, healthUsers: { select: { healthUserId: true } } },
    });
    if (profile?.active) {
      for (const link of profile.healthUsers) ids.add(link.healthUserId);
    }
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
