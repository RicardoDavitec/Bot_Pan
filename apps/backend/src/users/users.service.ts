import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { AccountStatus } from '../auth/auth.constants';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { buildWebProfile } from '../auth/web-profile';
import { CreateUserDto, UpdateUserDto } from './dto';

const userSelect = {
  id: true,
  name: true,
  email: true,
  cpf: true,
  role: true,
  accountStatus: true,
  mustChangePassword: true,
  active: true,
  supportOnly: true,
  service: true,
  registrationSource: true,
  cep: true,
  street: true,
  number: true,
  complement: true,
  neighborhood: true,
  city: true,
  state: true,
  phone: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateUserDto) {
    await this.ensureUniqueFields(dto.email, dto.cpf);

    const passwordHash = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: normalizeEmail(dto.email),
        cpf: dto.cpf,
        passwordHash,
        role: dto.role ?? 'USER',
        accountStatus: dto.accountStatus ?? 'ACTIVE',
        active: dto.active ?? true,
        supportOnly: dto.supportOnly ?? false,
        service: dto.service ?? 'PANIC',
        registrationSource: dto.registrationSource ?? 'ASSISTED_PANEL',
        cep: dto.cep,
        street: dto.street,
        number: dto.number,
        complement: dto.complement,
        neighborhood: dto.neighborhood,
        city: dto.city,
        state: dto.state,
        phone: dto.phone,
      },
      select: userSelect,
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      where: { role: { not: 'CUIDADOR' } },
      orderBy: { createdAt: 'desc' },
      select: userSelect,
    });
  }

  async findPending() {
    return this.prisma.user.findMany({
      where: { accountStatus: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      select: userSelect,
    });
  }

  async updateAccountStatus(id: string, status: AccountStatus, approverId: string) {
    await this.ensureExists(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: { accountStatus: status },
      select: userSelect,
    });

    await this.auditService.create(approverId, {
      action: status === 'ACTIVE' ? 'APPROVE_USER' : 'REJECT_USER',
      entityType: 'USER',
      entityId: id,
      metadata: { targetStatus: status, targetUserId: id },
    });

    return user;
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const webProfile = await buildWebProfile(this.prisma, user);

    return { ...user, webProfile };
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.ensureExists(id);

    if (dto.email) {
      await this.ensureUniqueFields(dto.email, undefined, id);
    }

    if (dto.cpf) {
      await this.ensureUniqueFields(undefined, dto.cpf, id);
    }

    const data: Record<string, unknown> = {
      name: dto.name,
      email: dto.email ? normalizeEmail(dto.email) : undefined,
      cpf: dto.cpf,
      role: dto.role,
      accountStatus: dto.accountStatus,
      active: dto.active,
      supportOnly: dto.supportOnly,
      service: dto.service,
      registrationSource: dto.registrationSource,
      cep: dto.cep,
      street: dto.street,
      number: dto.number,
      complement: dto.complement,
      neighborhood: dto.neighborhood,
      city: dto.city,
      state: dto.state,
      phone: dto.phone,
    };

    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);

    await this.prisma.user.delete({ where: { id } });

    return { message: 'Usuário removido com sucesso' };
  }

  private async ensureExists(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
  }

  private async ensureUniqueFields(
    email?: string,
    cpf?: string,
    currentUserId?: string,
  ) {
    if (email) {
      const existingEmail = await this.prisma.user.findFirst({
        where: {
          email: { equals: normalizeEmail(email), mode: 'insensitive' },
        },
      });

      if (existingEmail && existingEmail.id !== currentUserId) {
        throw new ConflictException('Email já registrado');
      }
    }

    if (cpf) {
      const existingCpf = await this.prisma.user.findUnique({
        where: { cpf },
      });

      if (existingCpf && existingCpf.id !== currentUserId) {
        throw new ConflictException('CPF já registrado');
      }
    }
  }
}