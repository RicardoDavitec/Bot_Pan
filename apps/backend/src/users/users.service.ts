import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { canActorManageTitular, getAdminBranch, type ScopedUser } from '../admin/admin-scope';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { AccountStatus } from '../auth/auth.constants';
import { normalizeSigsMatricula, serviceRequiresSigs } from '../auth/auth.constants';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { buildWebProfile } from '../auth/web-profile';
import { AccountApprovalNoticeService } from '../notifications/account-approval-notice.service';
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
  roomToolEnabled: true,
  roomJoinEnabled: true,
  roomPrivateEnabled: true,
  sigsMatricula: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly approvalNotice: AccountApprovalNoticeService,
  ) {}

  async create(dto: CreateUserDto, actor?: ScopedUser) {
    if (actor && dto.role === 'USER' && !canActorManageTitular(actor, { role: 'USER', service: dto.service, supportOnly: dto.supportOnly })) {
      throw new ForbiddenException('Sem permissao para cadastrar este perfil de titular');
    }
    if (actor && (dto.role === 'ADMIN' || dto.role === 'ADMIN_MASTER') && actor.role !== 'ADMIN_MASTER') {
      throw new ForbiddenException('Somente master pode criar administradores');
    }
    await this.ensureUniqueFields(dto.email, dto.cpf);

    if ((dto.registrationSource ?? 'ASSISTED_PANEL') === 'ASSISTED_PANEL') {
      if (!dto.cep?.trim() || !dto.street?.trim() || !dto.number?.trim() || !dto.city?.trim() || !dto.state?.trim()) {
        throw new BadRequestException('Endereco completo e obrigatorio no cadastro assistido Web');
      }
    }

    this.assertSigsForActivation(dto.service ?? 'PANIC', dto.sigsMatricula, dto.accountStatus ?? 'ACTIVE');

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
        sigsMatricula: normalizeSigsMatricula(dto.sigsMatricula) || null,
      },
      select: userSelect,
    });
  }

  async findAll(actor?: ScopedUser) {
    const rows = await this.prisma.user.findMany({
      where: { role: { not: 'CUIDADOR' } },
      orderBy: { createdAt: 'desc' },
      select: {
        ...userSelect,
        _count: { select: { caregiverHealthAssignments: true } },
      },
    });
    return rows.map(({ _count, ...user }) => ({
      ...user,
      caregiverLinkCount: _count.caregiverHealthAssignments,
    }));
  }

  async search(params: {
    q?: string;
    service?: string;
    role?: string;
    limit?: number;
    eligibleHealthTitular?: boolean;
  }) {
    const q = params.q?.trim();
    const cpfDigits = q?.replace(/\D/g, '') ?? '';
    const take = Math.min(Math.max(params.limit ?? 20, 1), 50);

    return this.prisma.user.findMany({
      where: {
        ...(params.role ? { role: params.role } : {}),
        ...(params.eligibleHealthTitular
          ? { service: { in: ['HEALTH', 'BOTH'] } }
          : params.service
            ? { service: params.service }
            : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { email: { contains: q, mode: 'insensitive' } },
                ...(cpfDigits.length >= 3 ? [{ cpf: { contains: cpfDigits } }] : []),
              ],
            }
          : {}),
        active: true,
      },
      orderBy: { name: 'asc' },
      take,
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

  async updateAccountStatus(
    id: string,
    status: AccountStatus,
    approver: ScopedUser & { id: string },
    extra?: {
      role?: 'USER' | 'ADMIN' | 'ADMIN_MASTER';
      supportOnly?: boolean;
      service?: 'PANIC' | 'HEALTH' | 'BOTH';
      sigsMatricula?: string;
    },
  ) {
    const current = await this.prisma.user.findUnique({
      where: { id },
      select: { service: true, sigsMatricula: true, role: true, accountStatus: true, email: true, phone: true },
    });
    if (!current) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (status === 'ACTIVE' && !extra?.service) {
      throw new BadRequestException('Defina o perfil antes de aprovar o usuário.');
    }

    const nextRole = extra?.role ?? (current.role as 'USER' | 'ADMIN' | 'ADMIN_MASTER');
    const nextService = extra?.service ?? (current.service as 'PANIC' | 'HEALTH' | 'BOTH');
    if (status === 'ACTIVE') {
      this.assertActorCanAssignProfile(approver, {
        role: nextRole,
        service: nextService,
        supportOnly: extra?.supportOnly ?? false,
      });
    }

    const nextMatricula =
      extra?.sigsMatricula != null ? extra.sigsMatricula : current.sigsMatricula;
    this.assertSigsForActivation(nextService, nextMatricula, status);

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        accountStatus: status,
        ...(status === 'ACTIVE' && extra?.role ? { role: extra.role } : {}),
        ...(status === 'ACTIVE' && extra?.supportOnly != null ? { supportOnly: extra.supportOnly } : {}),
        ...(extra?.service ? { service: extra.service } : {}),
        ...(extra?.sigsMatricula != null
          ? { sigsMatricula: normalizeSigsMatricula(extra.sigsMatricula) || null }
          : {}),
      },
      select: userSelect,
    });

    await this.auditService.create(approver.id, {
      action: status === 'ACTIVE' ? 'APPROVE_USER' : 'REJECT_USER',
      entityType: 'USER',
      entityId: id,
      metadata: { targetStatus: status, targetUserId: id },
    });

    let approvalNotice: string | undefined;
    if (current.accountStatus === 'PENDING' && status === 'ACTIVE') {
      approvalNotice = await this.approvalNotice.notify({
        id,
        email: current.email,
        phone: current.phone,
      });
    }

    return { ...user, approvalNotice };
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

  async update(id: string, dto: UpdateUserDto, actor?: ScopedUser) {
    await this.ensureExists(id);

    if (actor) {
      const target = await this.prisma.user.findUnique({
        where: { id },
        select: { role: true, service: true, supportOnly: true },
      });
      if (!target) throw new NotFoundException('Usuário não encontrado');
      if (target.role === 'USER' && !canActorManageTitular(actor, target)) {
        throw new ForbiddenException('Sem permissao para editar este usuario');
      }
      if (
        (target.role === 'ADMIN' || target.role === 'ADMIN_MASTER' || dto.role === 'ADMIN' || dto.role === 'ADMIN_MASTER') &&
        actor.role !== 'ADMIN_MASTER'
      ) {
        throw new ForbiddenException('Somente master pode alterar administradores');
      }
    }

    if (dto.email) {
      await this.ensureUniqueFields(dto.email, undefined, id);
    }

    if (dto.cpf) {
      await this.ensureUniqueFields(undefined, dto.cpf, id);
    }

    const existing = await this.prisma.user.findUnique({
      where: { id },
      select: { service: true, sigsMatricula: true, accountStatus: true },
    });
    if (!existing) {
      throw new NotFoundException('Usuário não encontrado');
    }
    this.assertSigsForActivation(
      dto.service ?? existing.service,
      dto.sigsMatricula !== undefined ? dto.sigsMatricula : existing.sigsMatricula,
      dto.accountStatus ?? existing.accountStatus,
    );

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
      sigsMatricula:
        dto.sigsMatricula !== undefined ? normalizeSigsMatricula(dto.sigsMatricula) || null : undefined,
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

  async remove(id: string, actor?: ScopedUser) {
    await this.ensureExists(id);
    if (actor) {
      const target = await this.prisma.user.findUnique({
        where: { id },
        select: { role: true, service: true, supportOnly: true },
      });
      if (!target) throw new NotFoundException('Usuário não encontrado');
      if (target.role === 'USER' && !canActorManageTitular(actor, target)) {
        throw new ForbiddenException('Sem permissao para remover este usuario');
      }
      if ((target.role === 'ADMIN' || target.role === 'ADMIN_MASTER') && actor.role !== 'ADMIN_MASTER') {
        throw new ForbiddenException('Somente master pode remover administradores');
      }
    }

    await this.prisma.user.delete({ where: { id } });

    return { message: 'Usuário removido com sucesso' };
  }

  async patchRoomPreferences(
    id: string,
    body: { roomToolEnabled?: boolean; roomJoinEnabled?: boolean; roomPrivateEnabled?: boolean },
  ) {
    const data: { roomToolEnabled?: boolean; roomJoinEnabled?: boolean; roomPrivateEnabled?: boolean } = {};
    if (typeof body.roomToolEnabled === 'boolean') data.roomToolEnabled = body.roomToolEnabled;
    if (typeof body.roomJoinEnabled === 'boolean') data.roomJoinEnabled = body.roomJoinEnabled;
    if (typeof body.roomPrivateEnabled === 'boolean') data.roomPrivateEnabled = body.roomPrivateEnabled;
    if (Object.keys(data).length === 0) return this.findOne(id);
    return this.prisma.user.update({ where: { id }, data, select: userSelect });
  }

  async roomToolOpenFor(user: {
    id: string;
    role: string;
    supportOnly?: boolean;
    roomToolEnabled?: boolean;
  }) {
    if (user.role === 'USER' && !user.supportOnly) return user.roomToolEnabled !== false;
    if (user.supportOnly) {
      const owners = await this.prisma.emergencyContact.findMany({
        where: { contactUserId: user.id, leftAt: null },
        select: { user: { select: { roomToolEnabled: true } } },
      });
      return owners.some((row) => row.user.roomToolEnabled !== false);
    }
    if (user.role === 'CUIDADOR') {
      const profile = await this.prisma.caregiverProfile.findUnique({
        where: { userId: user.id },
        select: { healthUsers: { select: { healthUser: { select: { roomToolEnabled: true } } } } },
      });
      return profile?.healthUsers.some((row) => row.healthUser.roomToolEnabled !== false) ?? false;
    }
    return false;
  }

  private assertActorCanAssignProfile(
    actor: ScopedUser,
    target: { role: string; service: string; supportOnly?: boolean },
  ) {
    if (actor.role === 'ADMIN_MASTER') return;
    if (actor.role !== 'ADMIN') {
      throw new ForbiddenException('Sem permissão para aprovar usuários.');
    }
    if (target.role !== 'USER') {
      throw new ForbiddenException('Somente o Admin MASTER pode atribuir perfil de operador.');
    }
    const branch = getAdminBranch(actor);
    const service = target.service;
    const allowed =
      branch === 'BOTH'
        ? service === 'PANIC' || service === 'HEALTH' || service === 'BOTH'
        : branch === 'HEALTH'
          ? service === 'HEALTH'
          : branch === 'PANIC'
            ? service === 'PANIC'
            : false;
    if (!allowed) {
      throw new ForbiddenException('Perfil fora da atribuição deste operador.');
    }
  }

  private assertSigsForActivation(
    service: string | null | undefined,
    sigsMatricula: string | null | undefined,
    accountStatus: string | null | undefined,
  ) {
    if (accountStatus !== 'ACTIVE') return;
    if (!serviceRequiresSigs(service)) return;
    if (normalizeSigsMatricula(sigsMatricula).length < 1) {
      throw new BadRequestException(
        'Titular saude ou panico & saude exige matricula SIGS antes de ativar',
      );
    }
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