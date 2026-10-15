import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UserMessageService } from '../notifications/user-message.service';
import { ConfigAdminService } from '../admin/config.service';
import { PanicEventsService } from './panic-events.service';
import {
  closeEligibility,
  closeMessage,
  latestActivity,
  type CloseReason,
  type GroupMember,
} from './operator-close.rules';

const memberSelect = { id: true, name: true, phone: true, email: true } as const;

@Injectable()
export class OperatorCloseService {
  private readonly logger = new Logger(OperatorCloseService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly messages: UserMessageService,
    private readonly settings: ConfigAdminService,
    private readonly panicEvents: PanicEventsService,
  ) {}

  private inactivityMinutes(): number {
    return this.settings.read().operatorCloseInactivityMinutes ?? 120;
  }

  private async loadEvent(id: string) {
    const ev = await this.prisma.panicEvent.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        status: true,
        eventType: true,
        publicCode: true,
        createdAt: true,
        capturedAt: true,
        user: { select: memberSelect },
      },
    });
    if (!ev) throw new NotFoundException('Evento de emergencia nao encontrado');
    return ev;
  }

  /** Titular, contatos com vinculo ATIVO e cuidadores vinculados ao titular. */
  async group(ownerId: string, owner: { id: string; name: string; phone: string | null; email: string | null }) {
    const [contacts, caregivers] = await Promise.all([
      this.prisma.emergencyContact.findMany({
        where: { userId: ownerId, status: 'ATIVO' },
        select: { contactUser: { select: memberSelect } },
      }),
      this.prisma.caregiverHealthUser.findMany({
        where: { healthUserId: ownerId },
        select: { caregiverProfile: { select: { user: { select: memberSelect } } } },
      }),
    ]);
    const members: GroupMember[] = [{ userId: owner.id, role: 'TITULAR', name: owner.name, phone: owner.phone, email: owner.email }];
    const seen = new Set([owner.id]);
    const add = (u: { id: string; name: string; phone: string | null; email: string | null }, role: GroupMember['role']) => {
      if (seen.has(u.id)) return;
      seen.add(u.id);
      members.push({ userId: u.id, role, name: u.name, phone: u.phone, email: u.email });
    };
    contacts.forEach((c) => add(c.contactUser, 'CONTATO'));
    caregivers.forEach((c) => add(c.caregiverProfile.user, 'CUIDADOR'));
    return members;
  }

  /** Ultima atividade interativa: acionamento, rastro, sala, leitura e resposta dos contatos. */
  private async lastActivityAt(ev: { id: string; createdAt: Date; capturedAt: Date | null }) {
    const [msg, ack, read] = await Promise.all([
      this.prisma.panicEventRoomMessage.findFirst({ where: { panicEventId: ev.id }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
      this.prisma.panicEventAcknowledge.findFirst({ where: { panicEventId: ev.id }, orderBy: { acknowledgedAt: 'desc' }, select: { acknowledgedAt: true } }),
      this.prisma.panicEventReadReceipt.findFirst({ where: { panicEventId: ev.id }, orderBy: { readAt: 'desc' }, select: { readAt: true } }),
    ]);
    return latestActivity([ev.createdAt, ev.capturedAt, msg?.createdAt, ack?.acknowledgedAt, read?.readAt]);
  }

  async status(id: string) {
    const ev = await this.loadEvent(id);
    const [members, attempts, lastActivityAt] = await Promise.all([
      this.group(ev.userId, ev.user),
      this.prisma.panicEventContactAttempt.findMany({ where: { panicEventId: id }, orderBy: { createdAt: 'asc' } }),
      this.lastActivityAt(ev),
    ]);
    const eligibility = closeEligibility({ group: members, attempts, lastActivityAt, inactivityMinutes: this.inactivityMinutes() });
    return {
      eventId: id,
      status: ev.status,
      members: members.map((m) => ({ ...m, attempts: attempts.filter((a) => a.targetUserId === m.userId) })),
      lastActivityAt,
      eligibility,
    };
  }

  async registerAttempt(
    operatorId: string,
    id: string,
    dto: { targetUserId: string; outcome: 'ATENDEU' | 'NAO_ATENDEU'; channel?: string; note?: string },
  ) {
    const ev = await this.loadEvent(id);
    if (ev.status === 'CLOSED') throw new BadRequestException('Evento ja encerrado');
    const member = (await this.group(ev.userId, ev.user)).find((m) => m.userId === dto.targetUserId);
    if (!member) throw new BadRequestException('Pessoa nao faz parte do grupo do titular');
    const attempt = await this.prisma.panicEventContactAttempt.create({
      data: {
        panicEventId: id,
        operatorId,
        targetUserId: member.userId,
        targetRole: member.role,
        channel: dto.channel?.trim() || 'TELEFONE',
        outcome: dto.outcome,
        note: dto.note?.trim() || null,
      },
    });
    await this.audit.create(operatorId, {
      action: 'panic_event_contact_attempt',
      entityType: 'PanicEvent',
      entityId: id,
      metadata: { targetUserId: member.userId, targetRole: member.role, outcome: dto.outcome, channel: attempt.channel },
    });
    return attempt;
  }

  async close(operatorId: string, id: string, dto: { reason: CloseReason; note?: string }) {
    const state = await this.status(id);
    if (state.status === 'CLOSED') throw new BadRequestException('Evento ja encerrado');
    if (!state.eligibility[dto.reason]) {
      throw new BadRequestException(this.refusal(dto.reason, state.eligibility));
    }
    const ev = await this.loadEvent(id);
    const now = new Date();
    await this.prisma.panicEvent.update({
      where: { id },
      data: { status: 'CLOSED', closedAt: now, closedById: operatorId, closeReason: dto.reason, closeNote: dto.note?.trim() || null },
    });

    const results = await Promise.all(
      state.members.map(async (member) => {
        const text = closeMessage({ member, ownerName: ev.user.name, publicCode: ev.publicCode, eventType: ev.eventType, reason: dto.reason });
        const [sms, email] = await Promise.all([
          this.messages.sendSms(member.phone, text.sms, { refId: id, eventType: 'OPERATOR_CLOSE' }).catch((e: unknown) => ({ ok: false, error: String(e) })),
          this.messages.sendEmail(member.email, text.subject, text.email).catch((e: unknown) => ({ ok: false, error: String(e) })),
        ]);
        return { userId: member.userId, role: member.role, sms: sms.ok, email: email.ok };
      }),
    );
    await this.prisma.panicEvent.update({ where: { id }, data: { closeNotifiedAt: new Date() } });
    await this.audit.create(operatorId, {
      action: ev.eventType === 'HEALTH' ? 'health_event_closed_by_operator' : 'panic_event_closed_by_operator',
      entityType: ev.eventType === 'HEALTH' ? 'HealthEvent' : 'PanicEvent',
      entityId: id,
      metadata: { reason: dto.reason, note: dto.note ?? null, ownerUserId: ev.userId, notified: results },
    });
    this.logger.log(`Evento ${id} encerrado pelo operador (${dto.reason}); ${results.length} membro(s) avisado(s)`);
    await this.panicEvents.publishLive(id);
    return { id, status: 'CLOSED', reason: dto.reason, notified: results };
  }

  private refusal(reason: CloseReason, e: ReturnType<typeof closeEligibility>): string {
    if (reason === 'CONTATO_EFETIVO') return 'Registre o contato efetivo (ATENDEU) com alguem do grupo antes de encerrar.';
    if (reason === 'TENTATIVA_FRUSTRADA') {
      return e.CONTATO_EFETIVO
        ? 'Alguem do grupo atendeu: encerre como CONTATO_EFETIVO.'
        : `Faltam tentativas com ${e.pendingMembers.length} pessoa(s) do grupo.`;
    }
    return `Evento com atividade ha ${e.inactiveForMinutes} min; o encerramento por inatividade exige ${e.inactivityMinutes} min.`;
  }
}
