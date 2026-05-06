import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto, UpdateContactDto } from './dto';

const contactSelect = {
  id: true,
  userId: true,
  cpf: true,
  name: true,
  phone: true,
  email: true,
  contactUserId: true,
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
} as const;

const INVITED_INITIAL_PASSWORD = 'trocar1';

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
      select: { id: true, name: true, email: true, active: true },
    });

    if (!user || !user.active) {
      return { exists: false };
    }

    // Retornamos existência e nome apenas; não expor email/CPF diretamente.
    return { exists: true, name: user.name };
  }

  async create(ownerUserId: string, dto: CreateContactDto) {
    await this.ensureOwnerExists(ownerUserId);
    await this.ensureUniqueContact(ownerUserId, dto.cpf, dto.email);

    const linkedUserId = await this.resolveLinkedUserId(
      ownerUserId,
      dto.contactUserId,
      dto.cpf,
      dto.email,
      dto.name,
    );

    return this.prisma.emergencyContact.create({
      data: {
        userId: ownerUserId,
        cpf: dto.cpf,
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
        contactUserId: linkedUserId,
      },
      select: contactSelect,
    });
  }

  async findAll(ownerUserId: string) {
    return this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId },
      orderBy: { createdAt: 'desc' },
      select: contactSelect,
    });
  }

  async findOne(ownerUserId: string, id: string) {
    const contact = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId },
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
    const nextEmail = dto.email ?? contact.email;

    if (dto.cpf || dto.email) {
      await this.ensureUniqueContact(ownerUserId, nextCpf, nextEmail, id);
    }

    const linkedUserId = await this.resolveLinkedUserId(
      ownerUserId,
      dto.contactUserId,
      nextCpf,
      nextEmail,
      dto.name ?? contact.name,
    );

    return this.prisma.emergencyContact.update({
      where: { id },
      data: {
        cpf: dto.cpf,
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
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

  private async ensureOwnerExists(ownerUserId: string) {
    const owner = await this.prisma.user.findUnique({ where: { id: ownerUserId } });

    if (!owner) {
      throw new NotFoundException('Usuário proprietário não encontrado');
    }
  }

  private async ensureOwnedContact(ownerUserId: string, id: string) {
    const contact = await this.prisma.emergencyContact.findFirst({
      where: { id, userId: ownerUserId },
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
        where: {
          OR: [{ cpf }, { email }],
        },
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
      // Contato ainda não tem usuário: cria conta convidada para habilitar vínculo e notificações.
      const passwordHash = await bcrypt.hash(INVITED_INITIAL_PASSWORD, 10);

      try {
        const created = await this.prisma.user.create({
          data: {
            name,
            email,
            cpf,
            passwordHash,
            supportOnly: true,
            mustChangePassword: true,
            registrationSource: 'INVITED',
          },
          select: { id: true },
        });

        linkedUser = created;
      } catch (error) {
        // Tratamento idempotente para corrida de criação (P2002 em CPF/email).
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          const existingAfterRace = await this.prisma.user.findFirst({
            where: {
              OR: [{ cpf }, { email }],
            },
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
    }

    if (linkedUser.id === ownerUserId) {
      throw new BadRequestException('Usuário não pode cadastrar a si mesmo como contato');
    }

    return linkedUser.id;
  }
}