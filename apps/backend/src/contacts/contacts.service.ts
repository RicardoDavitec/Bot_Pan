import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto, UpdateContactDto } from './dto';
import { LeaveContactRoleDto } from './dto/leave-contact-role.dto';

const OPEN_STATUSES = ['PENDENTE', 'ATIVO'] as const;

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
      cpf: true,
      phone: true,
      role: true,
      contact: true,
      accountStatus: true,
    },
  },
  user: { select: { id: true, name: true } },
} satisfies Prisma.EmergencyContactSelect;

type LinkRow = Prisma.EmergencyContactGetPayload<{ select: typeof linkSelect }>;

/**
 * Formato de resposta compatível com o APK anterior ao PF2/PF3: nome, telefone,
 * e-mail e CPF vêm do `User` vinculado (não há mais cópia em EmergencyContact).
 */
function toContactView(link: LinkRow) {
  return {
    id: link.id,
    userId: link.userId,
    contactUserId: link.contactUserId,
    status: link.status,
    displayName: link.displayName,
    voiceAlertOptIn: link.voiceAlertOptIn,
    name: link.displayName?.trim() || link.contactUser.name,
    cpf: link.contactUser.cpf,
    phone: link.contactUser.phone ?? '',
    email: link.contactUser.email,
    invitedAt: link.invitedAt,
    acceptedAt: link.acceptedAt,
    endedAt: link.endedAt,
    endedBy: link.endedBy,
    endReason: link.endReason,
    /** @deprecated PF6: use endedAt. */
    leftAt: link.endedAt,
    /** @deprecated PF6: use endReason. */
    leaveJustification: link.endReason,
    createdAt: link.createdAt,
    contactUser: link.contactUser,
    user: link.user,
  };
}

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async lookupByCpf(cpf: string) {
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) {
      return { exists: false };
    }

    const user = await this.prisma.user.findUnique({
      where: { cpf: digits },
      select: { id: true, name: true, email: true, phone: true, accountStatus: true },
    });

    if (!user || user.accountStatus === 'INACTIVE' || user.accountStatus === 'REJECTED') {
      return { exists: false };
    }

    return {
      exists: true,
      contactUserId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? undefined,
    };
  }

  /** Titular convida um usuário existente; o vínculo nasce PENDENTE até o aceite. */
  async create(ownerUserId: string, dto: CreateContactDto) {
    await this.ensureOwnerExists(ownerUserId);
    const contactUserId = await this.resolveExistingUserId(dto);
    const link = await this.createPendingLink(ownerUserId, contactUserId, dto.name);
    return toContactView(link);
  }

  /** Vínculos PENDENTE para usuários já cadastrados; devolve os ids sem cadastro. */
  async createPendingLinksByCpf(ownerUserId: string, cpfs: string[]): Promise<string[]> {
    if (cpfs.length === 0) return [];
    const users = await this.prisma.user.findMany({
      where: { cpf: { in: cpfs }, accountStatus: { in: ['ACTIVE', 'PENDING'] } },
      select: { id: true, cpf: true },
    });
    const byCpf = new Map(users.map((u) => [u.cpf, u.id]));
    for (const [cpf, id] of byCpf) {
      if (id === ownerUserId) {
        byCpf.delete(cpf);
        continue;
      }
      try {
        await this.createPendingLink(ownerUserId, id);
      } catch (error) {
        if (!(error instanceof ConflictException)) throw error;
      }
    }
    return cpfs.filter((cpf) => !byCpf.has(cpf));
  }

  /**
   * Convite válido (não consumido, não expirado) vira vínculo PENDENTE titular → novo usuário.
   * Código inválido não bloqueia o cadastro: devolve false.
   */
  async consumeInviteCode(code: string, contactUserId: string): Promise<boolean> {
    const invite = await this.prisma.contactInvite.findUnique({
      where: { code: code.trim().toUpperCase() },
    });
    if (!invite || invite.consumedAt || invite.expiresAt <= new Date() || invite.ownerUserId === contactUserId) {
      return false;
    }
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
    return true;
  }

  async findAll(ownerUserId: string, options?: { includeEnded?: boolean }) {
    const rows = await this.prisma.emergencyContact.findMany({
      where: {
        userId: ownerUserId,
        ...(options?.includeEnded ? {} : { status: { in: [...OPEN_STATUSES] } }),
      },
      orderBy: { createdAt: 'desc' },
      select: linkSelect,
    });
    return rows.map(toContactView);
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

  /** Contatos veem os demais contatos ATIVO do mesmo titular. */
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
            contactUser: { select: { name: true, phone: true, email: true } },
          },
          orderBy: { createdAt: 'asc' },
        });
        return {
          owner: link.user,
          peers: peers.map((p) => ({
            id: p.id,
            name: p.displayName?.trim() || p.contactUser.name,
            phone: p.contactUser.phone ?? '',
            email: p.contactUser.email,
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

  /** Só o apelido é do vínculo; dados cadastrais pertencem ao `User` do contato. */
  async update(ownerUserId: string, id: string, dto: UpdateContactDto) {
    const link = await this.findOne(ownerUserId, id);

    if (
      (dto.contactUserId && dto.contactUserId !== link.contactUserId) ||
      (dto.cpf && dto.cpf !== link.cpf)
    ) {
      throw new BadRequestException('Para trocar a pessoa, encerre este vínculo e convide outra.');
    }

    const updated = await this.prisma.emergencyContact.update({
      where: { id },
      data: { displayName: dto.name?.trim() || undefined },
      select: linkSelect,
    });
    return toContactView(updated);
  }

  /** Titular encerra o vínculo (lógico; histórico preservado). */
  async remove(ownerUserId: string, id: string) {
    await this.findOne(ownerUserId, id);

    await this.prisma.emergencyContact.update({
      where: { id },
      data: { status: 'ENCERRADO', endedAt: new Date(), endedBy: 'TITULAR' },
    });

    return { message: 'Contato removido com sucesso' };
  }

  private async createPendingLink(ownerUserId: string, contactUserId: string, displayName?: string) {
    if (contactUserId === ownerUserId) {
      throw new BadRequestException('Usuário não pode cadastrar a si mesmo como contato');
    }

    const open = await this.prisma.emergencyContact.findFirst({
      where: { userId: ownerUserId, contactUserId, status: { in: [...OPEN_STATUSES] } },
      select: { id: true },
    });
    if (open) {
      throw new ConflictException('Esta pessoa já é seu contato ou tem convite pendente');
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
        throw new ConflictException('Esta pessoa já é seu contato ou tem convite pendente');
      }
      throw error;
    }
  }

  private async resolveExistingUserId(dto: CreateContactDto): Promise<string> {
    if (dto.contactUserId) {
      const byId = await this.prisma.user.findUnique({
        where: { id: dto.contactUserId },
        select: { id: true, accountStatus: true },
      });
      if (!byId || byId.accountStatus === 'INACTIVE' || byId.accountStatus === 'REJECTED') {
        throw new BadRequestException('contactUserId informado não existe');
      }
      return byId.id;
    }

    const email = dto.email ? normalizeEmail(dto.email) : undefined;
    const candidates = await this.prisma.user.findMany({
      where: {
        accountStatus: { in: ['ACTIVE', 'PENDING'] },
        OR: [{ cpf: dto.cpf }, ...(email ? [{ email }] : [])],
      },
      select: { id: true, cpf: true, email: true },
    });

    const byCpf = candidates.find((c) => c.cpf === dto.cpf)?.id;
    const byEmail = email ? candidates.find((c) => c.email === email)?.id : undefined;
    if (byCpf && byEmail && byCpf !== byEmail) {
      throw new ConflictException('CPF e email pertencem a usuários diferentes');
    }

    const id = byCpf ?? byEmail;
    if (!id) {
      throw new BadRequestException(
        'Pessoa sem cadastro. Peça que ela instale o app e se cadastre; depois convide novamente.',
      );
    }
    return id;
  }

  private async ensureOwnerExists(ownerUserId: string) {
    const owner = await this.prisma.user.findUnique({
      where: { id: ownerUserId },
      select: { id: true },
    });

    if (!owner) {
      throw new NotFoundException('Usuário proprietário não encontrado');
    }
  }
}
