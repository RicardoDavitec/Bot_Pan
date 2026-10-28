import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { isTitular } from '../auth/profile';
import { normalizePhoneDigits } from '../common/phone.util';
import { UserMessageService } from '../notifications/user-message.service';
import { PrismaService } from '../prisma/prisma.service';
import { ContactsSigsSearchService, SigsContactCandidate } from './contacts-sigs-search.service';
import { CreateContactDto, InviteContactDto, UpdateContactDto } from './dto';
import { LeaveContactRoleDto } from './dto/leave-contact-role.dto';
import { auditOrigin } from '../common/request-context';

const OPEN_STATUSES = ['PENDENTE', 'ATIVO'] as const;

export const CONTACT_SEARCH_MAX_PER_WINDOW = 2;
export const CONTACT_SEARCH_WINDOW_MS = 15 * 60 * 1000;
const CONTACT_SEARCH_LIMIT = 5;
export const CONTACT_INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const CONTACT_INVITE_RESEND_MS = 60 * 60 * 1000;
const INVITE_NEUTRAL_MESSAGE = 'Convite enviado. A pessoa recebe o aviso por SMS e responde pelo app.';

export type ContactSearchResult = { id: string; name: string; city: string | null };

/** S0.P4 (SUG-035): códigos de erro distintos no fluxo "Adicionar contato" (APK chaveia por `code`). */
export const CONTACT_ERROR = {
  SEARCH_QUOTA_EXCEEDED: 'SEARCH_QUOTA_EXCEEDED',
  SEARCH_NAME_TOO_SHORT: 'SEARCH_NAME_TOO_SHORT',
  CONTACT_SELF: 'CONTACT_SELF',
  CONTACT_ALREADY_LINKED: 'CONTACT_ALREADY_LINKED',
  CONTACT_TARGET_NOT_FOUND: 'CONTACT_TARGET_NOT_FOUND',
} as const;

/** Nome para busca: pelo menos duas palavras ou cinco letras. */
export function normalizeSearchName(raw: string | undefined): string {
  const name = (raw ?? '').trim().replace(/\s+/g, ' ');
  const letters = name.replace(/[^\p{L}]/gu, '').length;
  if (name.split(' ').length < 2 && letters < 5) {
    throw new BadRequestException({
      code: CONTACT_ERROR.SEARCH_NAME_TOO_SHORT,
      message: 'Digite pelo menos duas palavras ou cinco letras do nome.',
    });
  }
  return name.slice(0, 120);
}

function searchMinSimilarity(): number {
  const value = Number(process.env.CONTACT_SEARCH_MIN_SIMILARITY);
  return Number.isFinite(value) && value > 0 && value < 1 ? value : 0.4;
}

const linkSelect = {
  id: true,
  userId: true,
  contactUserId: true,
  status: true,
  displayName: true,
  voiceAlertOptIn: true,
  invitedAt: true,
  acceptedAt: true,
  endedAt: true,
  endedBy: true,
  endReason: true,
  createdAt: true,
  contactUser: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  user: { select: { id: true, name: true } },
} satisfies Prisma.EmergencyContactSelect;

type LinkRow = Prisma.EmergencyContactGetPayload<{ select: typeof linkSelect }>;

const inviteSelect = {
  id: true,
  ownerUserId: true,
  name: true,
  phone: true,
  email: true,
  displayName: true,
  expiresAt: true,
  createdAt: true,
} satisfies Prisma.ContactInviteSelect;

type InviteRow = Prisma.ContactInviteGetPayload<{ select: typeof inviteSelect }>;

/** Convite a quem ainda não tem conta, no mesmo formato da lista de vínculos. */
function toInviteView(invite: InviteRow) {
  return {
    id: invite.id,
    userId: invite.ownerUserId,
    contactUserId: null,
    kind: 'INVITE' as const,
    status: 'CONVITE' as const,
    displayName: invite.displayName,
    name: invite.displayName?.trim() || invite.name,
    phone: invite.phone,
    email: invite.email,
    invitedAt: invite.createdAt,
    expiresAt: invite.expiresAt,
    createdAt: invite.createdAt,
  };
}

function newInviteCode(): string {
  return randomBytes(6).toString('base64url').toUpperCase().replace(/[^A-Z0-9]/g, 'X').slice(0, 8);
}

/**
 * Formato de resposta compatível com o APK anterior ao PF2/PF3: nome, telefone,
 * e-mail e CPF vêm do `User` vinculado (não há mais cópia em EmergencyContact).
 */
function toContactView(link: LinkRow) {
  const active = link.status === 'ATIVO';
  return {
    id: link.id,
    userId: link.userId,
    contactUserId: link.contactUserId,
    status: link.status,
    displayName: link.displayName,
    voiceAlertOptIn: link.voiceAlertOptIn,
    kind: 'LINK' as const,
    name: link.displayName?.trim() || link.contactUser.name,
    phone: active ? (link.contactUser.phone ?? '') : '',
    email: active ? link.contactUser.email : null,
    invitedAt: link.invitedAt,
    acceptedAt: link.acceptedAt,
    endedAt: link.endedAt,
    endedBy: link.endedBy,
    endReason: link.endReason,
    createdAt: link.createdAt,
    contactUser: { id: link.contactUser.id, name: link.contactUser.name },
    user: link.user,
  };
}

@Injectable()
export class ContactsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly messages: UserMessageService,
    private readonly sigsSearch?: ContactsSigsSearchService,
  ) {}

  /**
   * Busca por nome em toda a base ativa (exceto o próprio e quem já tem vínculo aberto):
   * exato sem acento/caixa primeiro; senão similaridade `pg_trgm`. No máximo duas buscas
   * por titular a cada 15 min. Devolve só nome e município.
   * S0.P5: sem resultado local e checkbox `sigsSearchEnabled` ligado, cai no SIGS
   * (nome + CPF mascarado) e o log sai com `source = 'SIGS'`.
   */
  async search(
    ownerUserId: string,
    rawName: string | undefined,
  ): Promise<(ContactSearchResult | SigsContactCandidate)[]> {
    const owner = await this.ensureTitular(ownerUserId);
    const name = normalizeSearchName(rawName);

    const recent = await this.prisma.contactSearchLog.count({
      where: { ownerUserId, createdAt: { gte: new Date(Date.now() - CONTACT_SEARCH_WINDOW_MS) } },
    });
    if (recent >= CONTACT_SEARCH_MAX_PER_WINDOW) {
      throw new HttpException(
        {
          code: CONTACT_ERROR.SEARCH_QUOTA_EXCEEDED,
          message: 'Limite de duas buscas atingido. Use a entrada manual do contato.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    let results = await this.prisma.$queryRaw<ContactSearchResult[]>`
      SELECT u.id, u.name, u.city FROM "User" u
      WHERE u.account_status = 'ACTIVE' AND u.id <> ${ownerUserId}
        AND NOT EXISTS (
          SELECT 1 FROM "EmergencyContact" ec
          WHERE ec.user_id = ${ownerUserId} AND ec.contact_user_id = u.id AND ec.status IN ('PENDENTE', 'ATIVO'))
        AND f_unaccent_lower(u.name) = f_unaccent_lower(${name})
      ORDER BY u.name
      LIMIT ${CONTACT_SEARCH_LIMIT}`;

    if (results.length === 0) {
      results = await this.prisma.$queryRaw<ContactSearchResult[]>`
        SELECT u.id, u.name, u.city FROM "User" u
        WHERE u.account_status = 'ACTIVE' AND u.id <> ${ownerUserId}
          AND NOT EXISTS (
            SELECT 1 FROM "EmergencyContact" ec
            WHERE ec.user_id = ${ownerUserId} AND ec.contact_user_id = u.id AND ec.status IN ('PENDENTE', 'ATIVO'))
          AND similarity(f_unaccent_lower(u.name), f_unaccent_lower(${name})) >= ${searchMinSimilarity()}
        ORDER BY similarity(f_unaccent_lower(u.name), f_unaccent_lower(${name})) DESC, u.name
        LIMIT ${CONTACT_SEARCH_LIMIT}`;
    }

    // S0.P5 (SUG-036): fallback ao SIGS quando o titular ligou o checkbox e a base
    // local não achou nada. Log com source = 'SIGS' mesmo sem resultado (audita uso/indisponibilidade).
    if (results.length === 0 && owner.sigsSearchEnabled && this.sigsSearch) {
      const sigsResults = await this.sigsSearch.searchByName(name);
      await this.prisma.contactSearchLog.create({
        data: { ownerUserId, query: name, resultCount: sigsResults?.length ?? 0, source: 'SIGS' },
      });
      return sigsResults ?? [];
    }

    await this.prisma.contactSearchLog.create({
      data: { ownerUserId, query: name, resultCount: results.length, source: 'LOCAL' },
    });
    return results.map((r) => ({ id: r.id, name: r.name, city: r.city ?? null }));
  }

  /** Dados para o formulário, só depois da escolha na busca; registra a importação. */
  async searchPreview(ownerUserId: string, contactUserId: string) {
    await this.ensureTitular(ownerUserId);
    if (contactUserId === ownerUserId) {
      throw new BadRequestException('Você não pode se adicionar como contato.');
    }
    const user = await this.prisma.user.findFirst({
      where: { id: contactUserId, accountStatus: 'ACTIVE' },
      select: { id: true, name: true, phone: true, email: true },
    });
    if (!user) throw new NotFoundException('Pessoa não encontrada');
    await this.prisma.auditLog.create({
      data: {
        ...auditOrigin(),
        userId: ownerUserId,
        action: 'CONTACT_DATA_IMPORTED',
        entityType: 'USER',
        entityId: user.id,
      },
    });
    return { id: user.id, name: user.name, phone: user.phone ?? '', email: user.email };
  }

  /** Titular (ou operador em nome dele) convida alguém achado na busca; nasce PENDENTE. */
  async create(ownerUserId: string, dto: CreateContactDto, actorId?: string) {
    const owner = await this.ensureTitular(ownerUserId);
    const target = await this.prisma.user.findFirst({
      where: { id: dto.contactUserId, accountStatus: { in: ['ACTIVE', 'PENDING'] } },
      select: { id: true, phone: true },
    });
    if (!target) {
      throw new BadRequestException({
        code: CONTACT_ERROR.CONTACT_TARGET_NOT_FOUND,
        message: 'Pessoa não encontrada',
      });
    }
    const link = await this.createPendingLink(ownerUserId, target.id, dto.displayName);
    await this.notifyLinkInvite(link.id, owner.name, target.phone, actorId ?? ownerUserId);
    return toContactView(link);
  }

  /**
   * Entrada manual. Celular ou CPF de conta existente vira vínculo PENDENTE (sem revelar
   * dados cadastrais); senão, convite com código por SMS e e-mail. Resposta sempre neutra.
   */
  async invite(ownerUserId: string, dto: InviteContactDto, actorId?: string) {
    const owner = await this.ensureTitular(ownerUserId);
    const phone = normalizePhoneDigits(dto.phone);
    const cpf = dto.cpf?.replace(/\D/g, '') || undefined;
    const displayName = dto.displayName?.trim() || dto.name.trim();
    const actor = actorId ?? ownerUserId;

    const existing = await this.prisma.user.findFirst({
      where: {
        id: { not: ownerUserId },
        accountStatus: { in: ['ACTIVE', 'PENDING'] },
        OR: [{ phone }, ...(cpf ? [{ cpf }] : [])],
      },
      select: { id: true, phone: true },
    });

    if (existing) {
      try {
        const link = await this.createPendingLink(ownerUserId, existing.id, displayName);
        await this.notifyLinkInvite(link.id, owner.name, existing.phone, actor);
      } catch (error) {
        if (!(error instanceof ConflictException)) throw error;
      }
      return { message: INVITE_NEUTRAL_MESSAGE };
    }

    const open = await this.prisma.contactInvite.findFirst({
      where: { ownerUserId, phone, consumedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    if (open) return { message: INVITE_NEUTRAL_MESSAGE };

    const invite = await this.prisma.contactInvite.create({
      data: {
        ownerUserId,
        name: dto.name.trim(),
        phone,
        email: dto.email ? normalizeEmail(dto.email) : null,
        cpf: cpf ?? null,
        displayName,
        code: newInviteCode(),
        expiresAt: new Date(Date.now() + CONTACT_INVITE_TTL_MS),
      },
      select: { ...inviteSelect, code: true },
    });
    await this.sendSignupInvite(invite, owner.name, actor);
    return { message: INVITE_NEUTRAL_MESSAGE };
  }

  /** Reenvia o aviso de um vínculo PENDENTE ou convite aberto; no máximo uma vez por hora. */
  async resendInvite(ownerUserId: string, id: string, actorId?: string) {
    const owner = await this.ensureTitular(ownerUserId);
    const lastSent = await this.prisma.auditLog.findFirst({
      where: {
        action: 'CONTACT_INVITE_SENT',
        entityId: id,
        createdAt: { gte: new Date(Date.now() - CONTACT_INVITE_RESEND_MS) },
      },
      select: { id: true },
    });
    if (lastSent) {
      throw new HttpException('Aviso já enviado na última hora. Tente mais tarde.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const actor = actorId ?? ownerUserId;
    const link = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId, status: 'PENDENTE' },
      select: { id: true, contactUser: { select: { phone: true } } },
    });
    if (link) {
      await this.notifyLinkInvite(link.id, owner.name, link.contactUser.phone, actor);
      return { message: INVITE_NEUTRAL_MESSAGE };
    }

    const invite = await this.prisma.contactInvite.findFirst({
      where: { id, ownerUserId, consumedAt: null, expiresAt: { gt: new Date() } },
      select: { ...inviteSelect, code: true },
    });
    if (!invite) throw new NotFoundException('Convite não encontrado ou já respondido');
    await this.sendSignupInvite(invite, owner.name, actor);
    return { message: INVITE_NEUTRAL_MESSAGE };
  }

  /**
   * Convite válido (não consumido, não expirado) vira vínculo PENDENTE titular → novo usuário.
   * Código inválido não bloqueia o cadastro: devolve false.
   */
  async consumeInviteCode(code: string, contactUserId: string): Promise<boolean> {
    const invite = await this.prisma.contactInvite.findUnique({
      where: { code: code.trim().toUpperCase() },
      select: { id: true, ownerUserId: true, name: true, displayName: true, consumedAt: true, expiresAt: true },
    });
    if (!invite || invite.consumedAt || invite.expiresAt <= new Date() || invite.ownerUserId === contactUserId) {
      return false;
    }
    await this.linkFromInvite(invite, contactUserId);
    return true;
  }

  /** No cadastro: convites abertos para o celular ou CPF do novo usuário viram vínculos PENDENTE. */
  async consumeInvitesFor(contactUserId: string, phone: string | null | undefined, cpf: string | null) {
    const digits = phone ? normalizePhoneDigits(phone) : '';
    const match = [...(cpf ? [{ cpf }] : []), ...(digits ? [{ phone: digits }] : [])];
    if (match.length === 0) return 0;
    const invites = await this.prisma.contactInvite.findMany({
      where: {
        consumedAt: null,
        expiresAt: { gt: new Date() },
        ownerUserId: { not: contactUserId },
        OR: match,
      },
      select: { id: true, ownerUserId: true, name: true, displayName: true },
    });
    for (const invite of invites) {
      await this.linkFromInvite(invite, contactUserId);
    }
    return invites.length;
  }

  async findAll(ownerUserId: string, options?: { includeEnded?: boolean }) {
    const [rows, invites] = await Promise.all([
      this.prisma.emergencyContact.findMany({
        where: {
          userId: ownerUserId,
          ...(options?.includeEnded ? {} : { status: { in: [...OPEN_STATUSES] } }),
        },
        orderBy: { createdAt: 'desc' },
        select: linkSelect,
      }),
      this.prisma.contactInvite.findMany({
        where: { ownerUserId, consumedAt: null, expiresAt: { gt: new Date() } },
        orderBy: { createdAt: 'desc' },
        select: inviteSelect,
      }),
    ]);
    return [...invites.map(toInviteView), ...rows.map(toContactView)];
  }

    /** Vínculos ATIVO em que o usuário autenticado é contato. */
  async findMySupportLinks(contactUserId: string) {
    return this.prisma.emergencyContact.findMany({
      where: { contactUserId, status: 'ATIVO' },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        user: { select: { id: true, name: true } },
      },
    });
  }

  /** Convites PENDENTE recebidos pelo usuário autenticado. */
  async findMyPendingInvites(contactUserId: string) {
    return this.prisma.emergencyContact.findMany({
      where: { contactUserId, status: 'PENDENTE' },
      orderBy: { invitedAt: 'desc' },
      select: {
        id: true,
        userId: true,
        invitedAt: true,
        user: { select: { id: true, name: true, city: true } },
      },
    });
  }

  /** Aceite do convite: vínculo ATIVO e o usuário passa a ter `contact = true`. */
  async acceptInvite(contactUserId: string, linkId: string) {
    const link = await this.prisma.emergencyContact.findFirst({
      where: { id: linkId, contactUserId, status: 'PENDENTE' },
      select: { id: true, userId: true, user: { select: { name: true } } },
    });
    if (!link) {
      throw new NotFoundException('Convite não encontrado ou já respondido');
    }

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: contactUserId }, data: { contact: true } }),
      this.prisma.emergencyContact.update({
        where: { id: linkId },
        data: { status: 'ATIVO', acceptedAt: now },
      }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId: contactUserId,
          action: 'CONTACT_INVITE_ACCEPTED',
          entityType: 'EmergencyContact',
          entityId: linkId,
          metadata: { ownerUserId: link.userId },
        },
      }),
    ]);

    return { message: `Agora você é contato de ${link.user.name}`, ownerName: link.user.name };
  }

  /** Contato encerra o vínculo com um titular (histórico preservado). */
  async leaveAsContact(contactUserId: string, contactId: string, dto: LeaveContactRoleDto) {
    const link = await this.prisma.emergencyContact.findFirst({
      where: { id: contactId, contactUserId, status: { in: [...OPEN_STATUSES] } },
      select: { id: true, userId: true, user: { select: { id: true, name: true } } },
    });

    if (!link) {
      throw new NotFoundException('Vinculo de contato nao encontrado ou ja encerrado');
    }

    const justification = dto.justification.trim();
    await this.prisma.$transaction([
      this.prisma.emergencyContact.update({
        where: { id: contactId },
        data: {
          status: 'ENCERRADO',
          endedAt: new Date(),
          endedBy: 'CONTATO',
          endReason: justification,
        },
      }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId: contactUserId,
          action: 'CONTACT_ROLE_LEFT',
          entityType: 'EmergencyContact',
          entityId: contactId,
          metadata: { ownerUserId: link.userId, ownerName: link.user.name, justification },
        },
      }),
    ]);

    return {
      message: `Papel de contato de ${link.user.name} encerrado com sucesso`,
      ownerName: link.user.name,
    };
  }

  /**
   * Usuário deixa o papel de contato: `contact = false` e todos os vínculos abertos
   * encerrados pelo CONTATO. Perfil Contato (`role = CONTATO`) não pode retirar o papel.
   */
  async retireContactRole(contactUserId: string, dto: LeaveContactRoleDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: contactUserId },
      select: { role: true, contact: true },
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    if (user.role === 'CONTATO') {
      throw new BadRequestException(
        'No perfil Contato o papel não pode ser retirado. Deixe cada vínculo ou cancele a conta.',
      );
    }
    const justification = dto.justification.trim();
    const [, ended] = await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: contactUserId }, data: { contact: false } }),
      this.prisma.emergencyContact.updateMany({
        where: { contactUserId, status: { in: [...OPEN_STATUSES] } },
        data: { status: 'ENCERRADO', endedAt: new Date(), endedBy: 'CONTATO', endReason: justification },
      }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId: contactUserId,
          action: 'CONTACT_ROLE_RETIRED',
          entityType: 'User',
          entityId: contactUserId,
          metadata: { justification },
        },
      }),
    ]);
    return { message: 'Você deixou de ser contato de emergência', endedLinks: ended.count };
  }

  /** Co-contatos: só vínculos ATIVO do mesmo titular e só o nome (RN-BP §6.1). */
  async findPeersForContactUser(contactUserId: string) {
    const myLinks = await this.prisma.emergencyContact.findMany({
      where: { contactUserId, status: 'ATIVO' },
      select: { userId: true, user: { select: { id: true, name: true } } },
    });

    const groups = await Promise.all(
      myLinks.map(async (link) => {
        const peers = await this.prisma.emergencyContact.findMany({
          where: { userId: link.userId, status: 'ATIVO', NOT: { contactUserId } },
          select: {
            id: true,
            displayName: true,
            contactUser: { select: { name: true } },
          },
          orderBy: { createdAt: 'asc' },
        });
        return {
          owner: link.user,
          peers: peers.map((p) => ({
            id: p.id,
            name: p.contactUser.name,
          })),
        };
      }),
    );

    return groups.filter((g) => g.peers.length > 0);
  }

  async findOne(ownerUserId: string, id: string) {
    const link = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId, status: { in: [...OPEN_STATUSES] } },
      select: linkSelect,
    });

    if (!link) {
      throw new NotFoundException('Contato não encontrado');
    }

    return toContactView(link);
  }

  /** Só atributos do vínculo; dados cadastrais pertencem ao `User` do contato. */
  async update(ownerUserId: string, id: string, dto: UpdateContactDto) {
    await this.findOne(ownerUserId, id);
    const updated = await this.prisma.emergencyContact.update({
      where: { id },
      data: {
        ...(dto.displayName !== undefined ? { displayName: dto.displayName.trim() || null } : {}),
        ...(dto.voiceAlertOptIn !== undefined ? { voiceAlertOptIn: dto.voiceAlertOptIn } : {}),
      },
      select: linkSelect,
    });
    return toContactView(updated);
  }

  /** Titular encerra o vínculo (lógico) ou cancela convite aberto. */
  async remove(ownerUserId: string, id: string, reason?: string) {
    return this.endForOwner(ownerUserId, id, { endedBy: 'TITULAR', actorId: ownerUserId, reason });
  }

  /** Operador encerra vínculo ou cancela convite de um titular; auditado com o ator. */
  async removeByOperator(ownerUserId: string, id: string, actorId: string, reason?: string) {
    return this.endForOwner(ownerUserId, id, { endedBy: 'OPERADOR', actorId, reason });
  }

  /** Convidado recusa: vínculo PENDENTE vira ENCERRADO pelo contato. */
  async declineInvite(contactUserId: string, linkId: string, reason?: string) {
    const link = await this.prisma.emergencyContact.findFirst({
      where: { id: linkId, contactUserId, status: 'PENDENTE' },
      select: { id: true, userId: true, user: { select: { name: true } } },
    });
    if (!link) throw new NotFoundException('Convite não encontrado ou já respondido');
    const endReason = reason?.trim() || null;
    await this.prisma.$transaction([
      this.prisma.emergencyContact.update({
        where: { id: linkId },
        data: { status: 'ENCERRADO', endedAt: new Date(), endedBy: 'CONTATO', endReason },
      }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId: contactUserId,
          action: 'CONTACT_INVITE_DECLINED',
          entityType: 'EmergencyContact',
          entityId: linkId,
          metadata: { ownerUserId: link.userId, reason: endReason },
        },
      }),
    ]);
    return { message: `Convite de ${link.user.name} recusado` };
  }

  private async endForOwner(
    ownerUserId: string,
    id: string,
    opts: { endedBy: 'TITULAR' | 'OPERADOR'; actorId: string; reason?: string },
  ) {
    const endReason = opts.reason?.trim() || null;
    const invite = await this.prisma.contactInvite.findFirst({
      where: { id, ownerUserId, consumedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    if (invite) {
      await this.prisma.$transaction([
        this.prisma.contactInvite.update({ where: { id }, data: { expiresAt: new Date() } }),
        this.prisma.auditLog.create({
          data: {
            ...auditOrigin(),
            userId: opts.actorId,
            action: 'CONTACT_INVITE_CANCELLED',
            entityType: 'ContactInvite',
            entityId: id,
            metadata: { ownerUserId, endedBy: opts.endedBy, reason: endReason },
          },
        }),
      ]);
      return { message: 'Convite cancelado' };
    }

    const link = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId, status: { in: [...OPEN_STATUSES] } },
      select: { id: true, contactUserId: true },
    });
    if (!link) throw new NotFoundException('Contato não encontrado');
    await this.prisma.$transaction([
      this.prisma.emergencyContact.update({
        where: { id },
        data: { status: 'ENCERRADO', endedAt: new Date(), endedBy: opts.endedBy, endReason },
      }),
      this.prisma.auditLog.create({
        data: {
          ...auditOrigin(),
          userId: opts.actorId,
          action: 'CONTACT_LINK_ENDED',
          entityType: 'EmergencyContact',
          entityId: id,
          metadata: { ownerUserId, contactUserId: link.contactUserId, endedBy: opts.endedBy, reason: endReason },
        },
      }),
    ]);
    return { message: 'Contato removido com sucesso' };
  }

  private async linkFromInvite(
    invite: { id: string; ownerUserId: string; name: string; displayName: string | null },
    contactUserId: string,
  ) {
    let linkId: string | null = null;
    try {
      linkId = (await this.createPendingLink(invite.ownerUserId, contactUserId, invite.displayName ?? invite.name)).id;
    } catch (error) {
      if (!(error instanceof ConflictException)) throw error;
    }
    await this.prisma.contactInvite.update({
      where: { id: invite.id },
      data: { consumedAt: new Date(), linkId },
    });
  }

  private portalInstallUrl() {
    return `${this.messages.publicOrigin()}/portal/app`;
  }

  private async notifyLinkInvite(linkId: string, ownerName: string, phone: string | null, actorId: string) {
    const portal = this.portalInstallUrl();
    const sms = await this.messages.sendSms(
      phone,
      `VitaGuard: ${ownerName} quer você como contato. Abra no SAFARI: ${portal} . No app, aba Apoio, aceite ou recuse.`,
      { refId: linkId, eventType: 'CONTACT_INVITE' },
    );
    await this.auditInviteSent(actorId, 'EmergencyContact', linkId, { sms: sms.ok });
  }

  private async sendSignupInvite(invite: InviteRow & { code: string }, ownerName: string, actorId: string) {
    const url = `${this.messages.publicOrigin()}/signup?perfil=CONTATO&convite=${invite.code}`;
    const portal = this.portalInstallUrl();
    const text =
      `VitaGuard: ${ownerName} convidou você. Abra no SAFARI: ${portal} . ` +
      `Cadastro: ${url} código ${invite.code} (7 dias).`;
    const [sms, email] = await Promise.all([
      this.messages.sendSms(invite.phone, text, { refId: invite.id, eventType: 'CONTACT_INVITE' }),
      this.messages.sendEmail(invite.email, 'VitaGuard: convite para contato de emergência', text),
    ]);
    await this.auditInviteSent(actorId, 'ContactInvite', invite.id, { sms: sms.ok, email: email.ok });
  }

  private async auditInviteSent(actorId: string, entityType: string, entityId: string, metadata: Prisma.InputJsonObject) {
    await this.prisma.auditLog.create({
      data: { ...auditOrigin(), userId: actorId, action: 'CONTACT_INVITE_SENT', entityType, entityId, metadata },
    });
  }

  private async createPendingLink(ownerUserId: string, contactUserId: string, displayName?: string) {
    if (contactUserId === ownerUserId) {
      throw new BadRequestException({
        code: CONTACT_ERROR.CONTACT_SELF,
        message: 'Usuário não pode cadastrar a si mesmo como contato',
      });
    }

    const open = await this.prisma.emergencyContact.findFirst({
      where: { userId: ownerUserId, contactUserId, status: { in: [...OPEN_STATUSES] } },
      select: { id: true },
    });
    if (open) {
      throw new ConflictException({
        code: CONTACT_ERROR.CONTACT_ALREADY_LINKED,
        message: 'Esta pessoa já é seu contato ou tem convite pendente',
      });
    }

    try {
      return await this.prisma.emergencyContact.create({
        data: {
          userId: ownerUserId,
          contactUserId,
          displayName: displayName?.trim() || null,
        },
        select: linkSelect,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException({
          code: CONTACT_ERROR.CONTACT_ALREADY_LINKED,
          message: 'Esta pessoa já é seu contato ou tem convite pendente',
        });
      }
      throw error;
    }
  }

  private async ensureTitular(ownerUserId: string) {
    const owner = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
      select: { name: true, role: true, sigsSearchEnabled: true },
    });
    if (!owner) throw new NotFoundException('Usuário não encontrado');
    if (!isTitular(owner)) {
      throw new ForbiddenException('Só titulares cadastram contatos de emergência.');
    }
    return owner;
  }
}
