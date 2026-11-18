import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { canActorManageTitular, getAdminBranch, type ScopedUser } from '../admin/admin-scope';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { AccountStatus, UserRole, UserService } from '../auth/auth.constants';
import { normalizeSigsMatricula, roleHasService, serviceRequiresSigs } from '../auth/auth.constants';
import { canBeContact, contactForRole, isCuidador, isMaster, isOperador, isStaff, isTitular, serviceForRole } from '../auth/profile';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { buildWebProfile } from '../auth/web-profile';
import { AccountApprovalNoticeService } from '../notifications/account-approval-notice.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import { approvalTrail, initialAccountStatus } from './account-approval';
import { assertMinimumIdentity, optionalCpf, optionalEmail } from '../auth/identity';
import { CoverageGuardService } from '../coverage-level/coverage-guard.service';

const userSelect = {
  id: true,
  name: true,
  approvedById: true,
  approvedAt: true,
  rejectedReason: true,
  email: true,
  cpf: true,
  role: true,
  accountStatus: true,
  mustChangePassword: true,
  service: true,
  contact: true,
  signupJustification: true,
  passwordChangedAt: true,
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
  sigsSearchEnabled: true,
  audioConsentVersion: true,
  audioConsentAt: true,
  audioConsentRevokedAt: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly approvalNotice: AccountApprovalNoticeService,
    @Optional() private readonly coverageGuard?: CoverageGuardService,
  ) {}

  async create(dto: CreateUserDto, actor?: ScopedUser & { id?: string }) {
    const role: UserRole = dto.role ?? 'TITULAR';
    const service = serviceForRole(role, dto.service);
    // F2.S140.P3 — cadastro HEALTH/CUIDADOR/BOTH exige capability health.
    if (this.coverageGuard && (role === 'CUIDADOR' || service === 'HEALTH' || service === 'BOTH')) {
      await this.coverageGuard.require('health', actor?.id);
    }
    if (actor && isStaff({ role }) && !isMaster(actor)) {
      throw new ForbiddenException('Somente master pode criar administradores');
    }
    if (actor && !isStaff({ role }) && !canActorManageTitular(actor, { role, service })) {
      throw new ForbiddenException('Sem permissao para cadastrar este perfil de titular');
    }
    const source = dto.registrationSource ?? 'ASSISTED_PANEL';
    const accountStatus = initialAccountStatus(source, actor, dto.accountStatus);
    const approvedById = accountStatus === 'ACTIVE' ? actor?.id ?? null : null;
    const email = optionalEmail(dto.email);
    const cpf = optionalCpf(dto.cpf);
    assertMinimumIdentity({ role, email, cpf, phone: dto.phone });
    await this.ensureUniqueFields(email ?? undefined, cpf ?? undefined);

    if (source === 'ASSISTED_PANEL') {
      if (!dto.cep?.trim() || !dto.street?.trim() || !dto.number?.trim() || !dto.city?.trim() || !dto.state?.trim()) {
        throw new BadRequestException('Endereco completo e obrigatorio no cadastro assistido Web');
      }
    }

    this.assertSigsForActivation(service, dto.sigsMatricula, accountStatus);

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const created = await this.prisma.user.create({
      data: {
        name: dto.name,
        email,
        cpf,
        passwordHash,
        passwordChangedAt: new Date(),
        mustChangePassword: true,
        role,
        accountStatus,
        approvedById,
        approvedAt: approvedById ? new Date() : null,
        service,
        contact: contactForRole(role, dto.contact),
        registrationSource: source,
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
    if (role === 'CUIDADOR') {
      await this.prisma.caregiverProfile.create({ data: { userId: created.id } });
    }
    return created;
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
        ...(params.role ? { role: params.role as UserRole } : {}),
        ...(params.eligibleHealthTitular
          ? { role: 'TITULAR' as const, service: { in: ['HEALTH', 'BOTH'] as UserService[] } }
          : params.service
            ? { service: params.service as UserService }
            : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: 'insensitive' as const } },
                { email: { contains: q, mode: 'insensitive' as const } },
                ...(cpfDigits.length >= 3 ? [{ cpf: { contains: cpfDigits } }] : []),
              ],
            }
          : {}),
        accountStatus: 'ACTIVE',
      },
      orderBy: { name: 'asc' },
      take,
      select: userSelect,
    });
  }

  async findPending() {
    const rows = await this.prisma.user.findMany({
      where: { accountStatus: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      select: userSelect,
    });
    return rows;
  }

  async updateAccountStatus(
    id: string,
    status: AccountStatus,
    approver: ScopedUser & { id: string },
    extra?: {
      role?: UserRole;
      contact?: boolean;
      service?: UserService;
      sigsMatricula?: string;
      rejectedReason?: string;
    },
  ) {
    const current = await this.prisma.user.findUnique({
      where: { id },
      select: {
        service: true,
        sigsMatricula: true,
        role: true,
        contact: true,
        accountStatus: true,
        email: true,
        phone: true,
      },
    });
    if (!current) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const nextRole: UserRole = extra?.role ?? current.role;
    if (status === 'ACTIVE' && roleHasService(nextRole) && !extra?.service && !current.service) {
      throw new BadRequestException('Defina o perfil antes de aprovar o usuário.');
    }
    const nextService = serviceForRole(nextRole, extra?.service ?? current.service);
    const nextContact = contactForRole(nextRole, extra?.contact ?? current.contact);
    if (status === 'ACTIVE') {
      this.assertActorCanAssignProfile(approver, { role: nextRole, service: nextService });
    }

    const nextMatricula =
      extra?.sigsMatricula != null ? extra.sigsMatricula : current.sigsMatricula;
    this.assertSigsForActivation(nextService, nextMatricula, status);

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        accountStatus: status,
        ...approvalTrail(status, current.accountStatus, approver.id, extra?.rejectedReason),
        ...(status === 'ACTIVE' ? { role: nextRole, service: nextService, contact: nextContact } : {}),
        ...(extra?.sigsMatricula != null
          ? { sigsMatricula: normalizeSigsMatricula(extra.sigsMatricula) || null }
          : {}),
      },
      select: userSelect,
    });

    if (status === 'REJECTED' || status === 'INACTIVE') {
      await this.revokeSessions(id);
    }

    await this.auditService.create(approver.id, {
      action: status === 'ACTIVE' ? 'APPROVE_USER' : 'REJECT_USER',
      entityType: 'USER',
      entityId: id,
      metadata: {
        targetStatus: status,
        targetUserId: id,
        ...(extra?.rejectedReason ? { rejectedReason: extra.rejectedReason } : {}),
      },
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

    const webProfile = buildWebProfile(user);

    return { ...user, webProfile };
  }

  async update(id: string, dto: UpdateUserDto, actor?: ScopedUser & { id?: string }) {
    await this.ensureExists(id);

    if (actor) {
      const target = await this.prisma.user.findUnique({
        where: { id },
        select: { role: true, service: true },
      });
      if (!target) throw new NotFoundException('Usuário não encontrado');
      if (!isStaff(target) && !canActorManageTitular(actor, target)) {
        throw new ForbiddenException('Sem permissao para editar este usuario');
      }
      if ((isStaff(target) || (dto.role && isStaff({ role: dto.role }))) && !isMaster(actor)) {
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
      select: { role: true, service: true, contact: true, sigsMatricula: true, accountStatus: true },
    });
    if (!existing) {
      throw new NotFoundException('Usuário não encontrado');
    }
    const nextRole: UserRole = dto.role ?? existing.role;
    const nextService = serviceForRole(nextRole, dto.service ?? existing.service);
    const nextContact = contactForRole(nextRole, dto.contact ?? existing.contact);
    const nextStatus: AccountStatus = dto.accountStatus ?? existing.accountStatus;
    this.assertSigsForActivation(
      nextService,
      dto.sigsMatricula !== undefined ? dto.sigsMatricula : existing.sigsMatricula,
      nextStatus,
    );

    const data: Record<string, unknown> = {
      name: dto.name,
      email: dto.email ? normalizeEmail(dto.email) : undefined,
      cpf: dto.cpf,
      role: nextRole,
      accountStatus: nextStatus,
      ...(actor?.id ? approvalTrail(nextStatus, existing.accountStatus, actor.id) : {}),
      service: nextService,
      contact: nextContact,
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
      data.passwordChangedAt = new Date();
      data.mustChangePassword = actor !== undefined;
    }

    if (existing.contact && !nextContact) {
      const ended = await this.endContactLinks(id, 'OPERADOR', 'Papel de contato retirado pelo operador');
      if (actor?.id) {
        await this.auditService.create(actor.id, {
          action: 'CONTACT_ROLE_REMOVED',
          entityType: 'User',
          entityId: id,
          metadata: { endedLinks: ended },
        });
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
    if (nextStatus !== existing.accountStatus && (nextStatus === 'REJECTED' || nextStatus === 'INACTIVE')) {
      await this.revokeSessions(id);
    }
    if (nextRole === 'CUIDADOR') {
      await this.prisma.caregiverProfile.upsert({ where: { userId: id }, create: { userId: id }, update: {} });
    }
    return updated;
  }

  /** Conta rejeitada/desativada não renova sessão: refresh tokens apagados (S1.P6). */
  private async revokeSessions(userId: string) {
    await this.prisma.refreshToken.deleteMany({ where: { userId } });
  }

  /** Contingência: usuário só volta a usar o sistema depois de trocar a senha. */
  async forcePasswordChange(id: string, actor: ScopedUser & { id: string }) {
    const target = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true, service: true },
    });
    if (!target) throw new NotFoundException('Usuário não encontrado');
    if (!isStaff(target) ? !canActorManageTitular(actor, target) : !isMaster(actor)) {
      throw new ForbiddenException('Sem permissao para este usuario');
    }
    await this.prisma.user.update({ where: { id }, data: { mustChangePassword: true } });
    await this.auditService.create(actor.id, {
      action: 'FORCE_PASSWORD_CHANGE',
      entityType: 'USER',
      entityId: id,
    });
    return { message: 'Troca de senha obrigatória no próximo acesso.' };
  }

  async remove(id: string, actor?: ScopedUser) {
    await this.ensureExists(id);
    if (actor) {
      const target = await this.prisma.user.findUnique({
        where: { id },
        select: { role: true, service: true },
      });
      if (!target) throw new NotFoundException('Usuário não encontrado');
      if (!isStaff(target) && !canActorManageTitular(actor, target)) {
        throw new ForbiddenException('Sem permissao para remover este usuario');
      }
      if (isStaff(target) && !isMaster(actor)) {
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

  /** S0.P5 (SUG-036): checkbox "buscar também no SIGS" do próprio titular. */
  async patchSigsSearchEnabled(id: string, enabled: unknown) {
    if (typeof enabled !== 'boolean') return this.findOne(id);
    return this.prisma.user.update({ where: { id }, data: { sigsSearchEnabled: enabled }, select: userSelect });
  }

  async roomToolOpenFor(user: {
    id: string;
    role: string;
    contact?: boolean;
    roomToolEnabled?: boolean;
  }) {
    if (isTitular(user) && user.roomToolEnabled !== false) return true;
    if (canBeContact(user)) {
      const owners = await this.prisma.emergencyContact.findMany({
        where: { contactUserId: user.id, status: 'ATIVO' },
        select: { user: { select: { roomToolEnabled: true } } },
      });
      if (owners.some((row) => row.user.roomToolEnabled !== false)) return true;
    }
    if (isCuidador(user)) {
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
    target: { role: string; service: string | null },
  ) {
    if (isMaster(actor)) return;
    if (!isOperador(actor)) {
      throw new ForbiddenException('Sem permissão para aprovar usuários.');
    }
    if (isStaff(target)) {
      throw new ForbiddenException('Somente o Admin MASTER pode atribuir perfil de operador.');
    }
    if (!isTitular(target)) return;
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

  /** Encerra vínculos abertos em que o usuário é contato (retirada de `contact`). */
  private async endContactLinks(contactUserId: string, endedBy: 'OPERADOR' | 'SISTEMA', reason: string) {
    const { count } = await this.prisma.emergencyContact.updateMany({
      where: { contactUserId, status: { in: ['PENDENTE', 'ATIVO'] } },
      data: { status: 'ENCERRADO', endedAt: new Date(), endedBy, endReason: reason },
    });
    return count;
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