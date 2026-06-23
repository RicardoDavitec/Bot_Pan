import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { normalizePhoneDigits, isValidBrazilPhone } from '../common/phone.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto, UpdateContactDto } from './dto';
import { LeaveContactRoleDto } from './dto/leave-contact-role.dto';

const activeContactWhere = { leftAt: null } as const;

const contactSelect = {
  id: true,
  userId: true,
  cpf: true,
  name: true,
  phone: true,
  email: true,
  contactUserId: true,
  leaveJustification: true,
  leftAt: true,
  createdAt: true,
  contactUser: {
    select: {
      id: true,
      name: true,
      email: true,
      cpf: true,
      role: true,
      active: true,
    },
  },
  user: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

const INVITED_INITIAL_PASSWORD = 'Trocar123!';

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
      select: { id: true, name: true, email: true, phone: true, active: true },
    });

    if (!user || !user.active) {
      return { exists: false };
    }

    const isPlaceholderEmail = /^invited\+.+@bot-pan\.local$/i.test(user.email);

    return {
      exists: true,
      name: user.name,
      email: isPlaceholderEmail ? undefined : user.email,
      phone: user.phone ?? undefined,
    };
  }

  async create(ownerUserId: string, dto: CreateContactDto) {
    await this.ensureOwnerExists(ownerUserId);

    const resolved = await this.resolveContactFields(dto);
    await this.ensureUniqueContact(ownerUserId, dto.cpf, resolved.email);

    const linkedUserId = await this.resolveLinkedUserId(
      ownerUserId,
      dto.contactUserId,
      dto.cpf,
      resolved.email,
      resolved.phone,
      dto.name,
    );

    return this.prisma.emergencyContact.create({
      data: {
        userId: ownerUserId,
        cpf: dto.cpf,
        name: dto.name,
        phone: resolved.phone,
        email: resolved.email,
        contactUserId: linkedUserId,
      },
      select: contactSelect,
    });
  }

  async findAll(ownerUserId: string, options?: { includeLeft?: boolean }) {
    return this.prisma.emergencyContact.findMany({
      where: {
        userId: ownerUserId,
        ...(options?.includeLeft ? {} : activeContactWhere),
      },
      orderBy: { createdAt: 'desc' },
      select: contactSelect,
    });
  }

  /** Vinculos ativos em que o usuario autenticado e contato de apoio. */
  async findMySupportLinks(contactUserId: string) {
    return this.prisma.emergencyContact.findMany({
      where: { contactUserId, ...activeContactWhere },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        user: { select: { id: true, name: true } },
      },
    });
  }

  /** Contato de apoio deixa o papel para um titular especifico (delecao logica + auditoria). */
  async leaveAsContact(contactUserId: string, contactId: string, dto: LeaveContactRoleDto) {
    const contact = await this.prisma.emergencyContact.findFirst({
      where: {
        id: contactId,
        contactUserId,
        ...activeContactWhere,
      },
      select: {
        id: true,
        userId: true,
        name: true,
        user: { select: { id: true, name: true } },
      },
    });

    if (!contact) {
      throw new NotFoundException('Vinculo de contato nao encontrado ou ja encerrado');
    }

    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.emergencyContact.update({
        where: { id: contactId },
        data: {
          leaveJustification: dto.justification.trim(),
          leftAt: now,
        },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: contactUserId,
          action: 'CONTACT_ROLE_LEFT',
          entityType: 'EmergencyContact',
          entityId: contactId,
          metadata: {
            ownerUserId: contact.userId,
            ownerName: contact.user.name,
            contactName: contact.name,
            justification: dto.justification.trim(),
          },
        },
      }),
    ]);

    return {
      message: `Papel de contato de ${contact.user.name} encerrado com sucesso`,
      ownerName: contact.user.name,
    };
  }

  /** Contatos de apoio veem os demais contatos vinculados ao mesmo usuario proprietario. */
  async findPeersForContactUser(contactUserId: string) {
    const myLinks = await this.prisma.emergencyContact.findMany({
      where: { contactUserId, ...activeContactWhere },
      select: {
        userId: true,
        user: { select: { id: true, name: true } },
      },
    });

    const groups = await Promise.all(
      myLinks.map(async (link) => {
        const peers = await this.prisma.emergencyContact.findMany({
          where: {
            userId: link.userId,
            NOT: { contactUserId },
            ...activeContactWhere,
          },
          select: { id: true, name: true, phone: true, email: true },
          orderBy: { createdAt: 'asc' },
        });
        return {
          owner: link.user,
          peers,
        };
      }),
    );

    return groups.filter((g) => g.peers.length > 0);
  }

  async findOne(ownerUserId: string, id: string) {
    const contact = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId, ...activeContactWhere },
      select: contactSelect,
    });

    if (!contact) {
      throw new NotFoundException('Contato não encontrado');
    }

    return contact;
  }

  async update(ownerUserId: string, id: string, dto: UpdateContactDto) {
    const contact = await this.ensureOwnedContact(ownerUserId, id);

    const nextCpf = dto.cpf ?? contact.cpf;
    const nextEmail = dto.email ? normalizeEmail(dto.email) : contact.email;
    const nextPhone = dto.phone !== undefined
      ? this.normalizeRequiredPhone(dto.phone)
      : contact.phone;

    if (dto.cpf || dto.email) {
      await this.ensureUniqueContact(ownerUserId, nextCpf, nextEmail, id);
    }

    const linkedUserId = await this.resolveLinkedUserId(
      ownerUserId,
      dto.contactUserId,
      nextCpf,
      nextEmail,
      nextPhone,
      dto.name ?? contact.name,
    );

    return this.prisma.emergencyContact.update({
      where: { id },
      data: {
        cpf: dto.cpf,
        name: dto.name,
        phone: dto.phone !== undefined ? nextPhone : undefined,
        email: dto.email ? nextEmail : undefined,
        contactUserId: linkedUserId,
      },
      select: contactSelect,
    });
  }

  async remove(ownerUserId: string, id: string) {
    await this.ensureOwnedContact(ownerUserId, id);

    await this.prisma.emergencyContact.delete({ where: { id } });

    return { message: 'Contato removido com sucesso' };
  }

  /** Replica dados cadastrais do User vinculado em todos os EmergencyContact correspondentes. */
  async replicateUserToEmergencyContacts(contactUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: contactUserId },
      select: { name: true, email: true, cpf: true, phone: true },
    });

    if (!user?.phone?.trim()) {
      return;
    }

    const phone = normalizePhoneDigits(user.phone);
    if (!isValidBrazilPhone(phone)) {
      return;
    }

    await this.prisma.emergencyContact.updateMany({
      where: {
        OR: [{ contactUserId }, { cpf: user.cpf }],
        ...activeContactWhere,
      },
      data: {
        name: user.name,
        email: user.email,
        phone,
      },
    });
  }

  private async resolveContactFields(dto: CreateContactDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { cpf: dto.cpf },
      select: { email: true, phone: true },
    });

    const email = dto.email
      ? normalizeEmail(dto.email)
      : existingUser?.email
        ? normalizeEmail(existingUser.email)
        : '';
    let phone = dto.phone
      ? normalizePhoneDigits(dto.phone)
      : existingUser?.phone
        ? normalizePhoneDigits(existingUser.phone)
        : '';

    if (!email) {
      throw new BadRequestException('Email é obrigatório');
    }
    if (!isValidBrazilPhone(phone)) {
      throw new BadRequestException('Telefone é obrigatório e deve ter 10 ou 11 dígitos');
    }

    return { email, phone };
  }

  private normalizeRequiredPhone(phone: string): string {
    const digits = normalizePhoneDigits(phone);
    if (!isValidBrazilPhone(digits)) {
      throw new BadRequestException('Telefone deve ter 10 ou 11 dígitos (DDD + número)');
    }
    return digits;
  }

  private async ensureOwnerExists(ownerUserId: string) {
    const owner = await this.prisma.user.findUnique({ where: { id: ownerUserId } });

    if (!owner) {
      throw new NotFoundException('Usuário proprietário não encontrado');
    }
  }

  private async ensureOwnedContact(ownerUserId: string, id: string) {
    const contact = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId, ...activeContactWhere },
    });

    if (!contact) {
      throw new NotFoundException('Contato não encontrado');
    }

    return contact;
  }

  private async ensureUniqueContact(
    ownerUserId: string,
    cpf: string,
    email: string,
    currentContactId?: string,
  ) {
    const existing = await this.prisma.emergencyContact.findFirst({
      where: {
        userId: ownerUserId,
        OR: [{ cpf }, { email }],
        ...activeContactWhere,
      },
    });

    if (existing && existing.id !== currentContactId) {
      throw new ConflictException('Já existe um contato com este CPF ou email');
    }
  }

  private async resolveLinkedUserId(
    ownerUserId: string,
    explicitContactUserId: string | undefined,
    cpf: string,
    email: string,
    phone: string,
    name: string,
  ) {
    if (explicitContactUserId === '') {
      return null;
    }

    let linkedUser: { id: string } | null = null;

    if (explicitContactUserId) {
      linkedUser = await this.prisma.user.findUnique({
        where: { id: explicitContactUserId },
        select: { id: true },
      });

      if (!linkedUser) {
        throw new BadRequestException('contactUserId informado não existe');
      }
    } else {
      const candidates = await this.prisma.user.findMany({
        where: { OR: [{ cpf }, { email }] },
        select: { id: true, cpf: true, email: true },
      });

      if (candidates.length > 0) {
        const userIdByCpf = candidates.find((c) => c.cpf === cpf)?.id;
        const userIdByEmail = candidates.find((c) => c.email === email)?.id;

        if (userIdByCpf && userIdByEmail && userIdByCpf !== userIdByEmail) {
          throw new ConflictException('CPF e email pertencem a usuários diferentes');
        }

        linkedUser = { id: userIdByCpf ?? userIdByEmail ?? candidates[0].id };
      }
    }

    if (!linkedUser) {
      const resolvedEmail = email;
      const passwordHash = await bcrypt.hash(INVITED_INITIAL_PASSWORD, 10);

      try {
        const created = await this.prisma.user.create({
          data: {
            name,
            email: resolvedEmail,
            cpf,
            phone,
            passwordHash,
            supportOnly: true,
            mustChangePassword: true,
            registrationSource: 'INVITED',
          },
          select: { id: true },
        });

        linkedUser = created;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const existingAfterRace = await this.prisma.user.findFirst({
            where: { OR: [{ cpf }, { email }] },
            select: { id: true },
          });

          if (!existingAfterRace) {
            throw error;
          }

          linkedUser = existingAfterRace;
        } else {
          throw error;
        }
      }
    } else {
      // Mantém User alinhado aos dados informados no convite quando ainda incompletos.
      await this.prisma.user.updateMany({
        where: {
          id: linkedUser.id,
          OR: [{ phone: null }, { phone: '' }],
        },
        data: { phone },
      });
    }

    if (linkedUser.id === ownerUserId) {
      throw new BadRequestException('Usuário não pode cadastrar a si mesmo como contato');
    }

    return linkedUser.id;
  }
}
