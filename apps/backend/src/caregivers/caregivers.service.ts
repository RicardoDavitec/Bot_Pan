import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { optionalCpf, optionalEmail } from '../auth/identity';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { isValidBrazilPhone, normalizePhoneDigits } from '../common/phone.util';
import { CreateCaregiverDto, UpdateCaregiverDto } from './dto';
import type { CaregiverWorkPeriodDto } from './dto/create-caregiver.dto';
import { caregiverModeEnabled } from '../config/feature-flags';
import { ConfigAdminService } from '../admin/config.service';
import { assertCaregiverScheduleRules, periodFromStart } from './caregiver-schedule-rules';
import { isTitular } from '../auth/profile';

const userSelect = {
  id: true,
  name: true,
  email: true,
  cpf: true,
  phone: true,
  role: true,
  service: true,
  accountStatus: true,
  createdAt: true,
} as const;

const profileInclude = {
  user: { select: userSelect },
  schedules: {
    include: { healthUser: { select: { id: true, name: true } } },
  },
  healthUsers: {
    include: {
      healthUser: { select: userSelect },
    },
  },
} as const;

type ScheduleSlotInput = {
  dayOfWeek: number;
  period: CaregiverWorkPeriodDto;
  startMinutes: number;
  endMinutes: number;
  healthUserId?: string | null;
  isOvernight?: boolean;
};

function mapCaregiver(profile: {
  id: string;
  userId: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string | null;
    cpf: string | null;
    phone: string | null;
    role: string;
    accountStatus: string;
    createdAt: Date;
  };
  schedules: {
    id: string;
    dayOfWeek: number;
    period: string;
    startMinutes: number;
    endMinutes: number;
    healthUserId: string | null;
    isOvernight: boolean;
    healthUser?: { id: string; name: string } | null;
  }[];
  healthUsers: {
    healthUser: {
      id: string;
      name: string;
      email: string | null;
      cpf: string | null;
      phone: string | null;
      role: string;
      service: string | null;
      accountStatus: string;
    };
  }[];
}) {
  return {
    id: profile.id,
    userId: profile.userId,
    name: profile.user.name,
    email: profile.user.email,
    cpf: profile.user.cpf,
    phone: profile.user.phone,
    role: profile.user.role,
    accountStatus: profile.user.accountStatus,
    userActive: profile.user.accountStatus === 'ACTIVE',
    active: profile.user.accountStatus === 'ACTIVE',
    notes: profile.notes,
    healthUsers: profile.healthUsers.map((link) => ({
      id: link.healthUser.id,
      name: link.healthUser.name,
      email: link.healthUser.email,
      cpf: link.healthUser.cpf,
      phone: link.healthUser.phone,
      service: link.healthUser.service,
      active: link.healthUser.accountStatus === 'ACTIVE',
    })),
    schedules: profile.schedules
      .slice()
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.period.localeCompare(b.period))
      .map((slot) => ({
        id: slot.id,
        dayOfWeek: slot.dayOfWeek,
        period: slot.period,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
        healthUserId: slot.healthUserId,
        healthUserName: slot.healthUser?.name ?? null,
        isOvernight: slot.isOvernight,
      })),
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

@Injectable()
export class CaregiversService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configAdmin: ConfigAdminService,
  ) {}

  async findAll() {
    const profiles = await this.prisma.caregiverProfile.findMany({
      include: profileInclude,
      orderBy: { createdAt: 'desc' },
    });

    return profiles.map(mapCaregiver);
  }

  async findMe(userId: string) {
    if (!caregiverModeEnabled()) {
      throw new NotFoundException('Modo cuidador indisponivel');
    }
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      include: profileInclude,
    });

    if (!profile) {
      throw new NotFoundException('Perfil de cuidador não encontrado');
    }

    if (profile.user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Usuário cuidador inativo');
    }

    return mapCaregiver(profile);
  }

  async create(dto: CreateCaregiverDto, actorId?: string) {
    const schedules = this.normalizeSchedules(dto.schedules ?? []);
    this.validateSchedules(schedules);
    const healthUserIds = this.normalizeHealthUserIds(dto.healthUserIds);
    await this.validateHealthUserIds(healthUserIds);
    await this.ensureUniqueFields(dto.email, dto.cpf);

    const phone = this.normalizeRequiredPhone(dto.phone);
    const passwordHash = await bcrypt.hash(dto.password, 10);

    const profile = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email: optionalEmail(dto.email),
          cpf: optionalCpf(dto.cpf),
          phone,
          passwordHash,
          role: 'CUIDADOR',
          accountStatus: dto.active === false ? 'INACTIVE' : 'ACTIVE',
          ...(dto.active !== false && actorId ? { approvedById: actorId, approvedAt: new Date() } : {}),
          passwordChangedAt: new Date(),
          mustChangePassword: true,
          registrationSource: 'ASSISTED_PANEL',
        },
        select: userSelect,
      });

      const createdProfile = await tx.caregiverProfile.create({
        data: {
          userId: user.id,
          notes: dto.notes,
        },
      });

      if (schedules.length > 0) {
        await tx.caregiverScheduleSlot.createMany({
          data: schedules.map((slot) => ({
            caregiverProfileId: createdProfile.id,
            dayOfWeek: slot.dayOfWeek,
            period: slot.period,
            startMinutes: slot.startMinutes,
            endMinutes: slot.endMinutes,
            healthUserId: slot.healthUserId ?? null,
            isOvernight: slot.isOvernight ?? false,
          })),
        });
      }

      if (healthUserIds.length > 0) {
        await tx.caregiverHealthUser.createMany({
          data: healthUserIds.map((healthUserId) => ({
            caregiverProfileId: createdProfile.id,
            healthUserId,
          })),
        });
      }

      return tx.caregiverProfile.findUniqueOrThrow({
        where: { id: createdProfile.id },
        include: profileInclude,
      });
    });

    return mapCaregiver(profile);
  }

  async update(id: string, dto: UpdateCaregiverDto) {
    const existing = await this.prisma.caregiverProfile.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!existing) {
      throw new NotFoundException('Cuidador não encontrado');
    }

    const schedules = dto.schedules !== undefined ? this.normalizeSchedules(dto.schedules) : undefined;
    if (schedules !== undefined) {
      this.validateSchedules(schedules);
    }

    const healthUserIds =
      dto.healthUserIds !== undefined ? this.normalizeHealthUserIds(dto.healthUserIds) : undefined;
    if (healthUserIds !== undefined) {
      await this.validateHealthUserIds(healthUserIds);
    }

    if (dto.email) {
      await this.ensureUniqueFields(dto.email, undefined, existing.userId);
    }

    if (dto.cpf) {
      await this.ensureUniqueFields(undefined, dto.cpf, existing.userId);
    }

    const normalizedPhone =
      dto.phone !== undefined ? this.normalizeRequiredPhone(dto.phone) : undefined;

    const profile = await this.prisma.$transaction(async (tx) => {
      const userData: Record<string, unknown> = {
        name: dto.name,
        email: dto.email ? normalizeEmail(dto.email) : undefined,
        cpf: dto.cpf,
        phone: normalizedPhone,
        accountStatus: dto.active === undefined ? undefined : dto.active ? 'ACTIVE' : 'INACTIVE',
      };

      if (dto.password) {
        userData.passwordHash = await bcrypt.hash(dto.password, 10);
        userData.passwordChangedAt = new Date();
        userData.mustChangePassword = true;
      }

      await tx.user.update({
        where: { id: existing.userId },
        data: userData,
      });

      await tx.caregiverProfile.update({
        where: { id },
        data: { notes: dto.notes },
      });

      if (schedules !== undefined) {
        await tx.caregiverScheduleSlot.deleteMany({
          where: { caregiverProfileId: id },
        });

        if (schedules.length > 0) {
          await tx.caregiverScheduleSlot.createMany({
            data: schedules.map((slot) => ({
              caregiverProfileId: id,
              dayOfWeek: slot.dayOfWeek,
              period: slot.period,
              startMinutes: slot.startMinutes,
              endMinutes: slot.endMinutes,
              healthUserId: slot.healthUserId ?? null,
              isOvernight: slot.isOvernight ?? false,
            })),
          });
        }
      }

      if (healthUserIds !== undefined) {
        await tx.caregiverHealthUser.deleteMany({
          where: { caregiverProfileId: id },
        });

        if (healthUserIds.length > 0) {
          await tx.caregiverHealthUser.createMany({
            data: healthUserIds.map((healthUserId) => ({
              caregiverProfileId: id,
              healthUserId,
            })),
          });
        }
      }

      return tx.caregiverProfile.findUniqueOrThrow({
        where: { id },
        include: profileInclude,
      });
    });

    return mapCaregiver(profile);
  }

  async searchHealthUsersForMe(userId: string, q?: string) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      select: { id: true, user: { select: { accountStatus: true } } },
    });

    if (profile?.user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Perfil de cuidador inativo');
    }

    const query = q?.trim();
    const cpfDigits = query?.replace(/\D/g, '') ?? '';

    const linked = await this.prisma.caregiverHealthUser.findMany({
      where: { caregiverProfileId: profile.id },
      select: { healthUserId: true },
    });
    const linkedIds = linked.map((item) => item.healthUserId);

    return this.prisma.user.findMany({
      where: {
        role: 'TITULAR',
        service: { in: ['HEALTH', 'BOTH'] },
        accountStatus: 'ACTIVE',
        id: { notIn: linkedIds },
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: 'insensitive' as const } },
                { email: { contains: query, mode: 'insensitive' as const } },
                ...(cpfDigits.length >= 3 ? [{ cpf: { contains: cpfDigits } }] : []),
              ],
            }
          : {}),
      },
      orderBy: { name: 'asc' },
      take: 20,
      select: { id: true, name: true, email: true, cpf: true, phone: true, service: true, accountStatus: true },
    });
  }

  async linkHealthUserMe(userId: string, healthUserId: string) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      select: { id: true, user: { select: { accountStatus: true } } },
    });

    if (profile?.user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Perfil de cuidador inativo');
    }

    await this.validateHealthUserIds([healthUserId]);

    const existing = await this.prisma.caregiverHealthUser.findUnique({
      where: {
        caregiverProfileId_healthUserId: {
          caregiverProfileId: profile.id,
          healthUserId,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Titular HEALTH ja vinculado a este cuidador');
    }

    await this.prisma.caregiverHealthUser.create({
      data: {
        caregiverProfileId: profile.id,
        healthUserId,
      },
    });

    return this.findMe(userId);
  }

  async unlinkHealthUserMe(userId: string, healthUserId: string) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      select: { id: true, user: { select: { accountStatus: true } } },
    });

    if (profile?.user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Perfil de cuidador inativo');
    }

    const deleted = await this.prisma.caregiverHealthUser.deleteMany({
      where: {
        caregiverProfileId: profile.id,
        healthUserId,
      },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Vinculo com titular HEALTH nao encontrado');
    }

    await this.prisma.caregiverScheduleSlot.deleteMany({
      where: {
        caregiverProfileId: profile.id,
        healthUserId,
      },
    });

    return this.findMe(userId);
  }

  async remove(id: string) {
    const existing = await this.prisma.caregiverProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existing) {
      throw new NotFoundException('Cuidador não encontrado');
    }

    await this.prisma.user.delete({ where: { id: existing.userId } });

    return { message: 'Cuidador removido com sucesso' };
  }

  private normalizeRequiredPhone(phone: string): string {
    const digits = normalizePhoneDigits(phone);
    if (!isValidBrazilPhone(digits)) {
      throw new BadRequestException('Telefone é obrigatório (10 ou 11 dígitos com DDD)');
    }
    return digits;
  }

  private normalizeHealthUserIds(ids?: string[]): string[] {
    if (!ids?.length) return [];
    return [...new Set(ids.map((id) => id.trim()).filter(Boolean))];
  }

  private async validateHealthUserIds(healthUserIds: string[]) {
    if (healthUserIds.length === 0) return;

    const users = await this.prisma.user.findMany({
      where: { id: { in: healthUserIds } },
      select: { id: true, role: true, service: true, name: true },
    });

    if (users.length !== healthUserIds.length) {
      throw new BadRequestException('Um ou mais usuários HEALTH informados não existem');
    }

    for (const user of users) {
      if (!isTitular(user)) {
        throw new BadRequestException(
          `Usuário "${user.name}" não é titular e não pode ser associado ao cuidador`,
        );
      }

      if (user.service !== 'HEALTH' && user.service !== 'BOTH') {
        throw new BadRequestException(
          `Usuário "${user.name}" é do serviço ${user.service}; cuidadores só atendem titulares HEALTH ou BOTH`,
        );
      }
    }
  }

  private normalizeSchedules(schedules: ScheduleSlotInput[]) {
    return schedules
      .filter((slot) => !(slot.startMinutes === 0 && slot.endMinutes === 0))
      .map((slot) => {
        const isOvernight = slot.isOvernight ?? false;
        let endMinutes = slot.endMinutes;

        if (isOvernight && endMinutes <= slot.startMinutes) {
          endMinutes += 1440;
        } else if (!isOvernight && endMinutes === 0 && slot.startMinutes > 0) {
          endMinutes = 1440;
        }

        return {
          ...slot,
          healthUserId: slot.healthUserId ?? null,
          isOvernight,
          endMinutes,
        };
      });
  }

  private validateSchedules(schedules: ScheduleSlotInput[]) {
    for (const slot of schedules) {
      if (slot.startMinutes === 0 && slot.endMinutes === 0) {
        throw new BadRequestException(
          `Horário inválido no dia ${slot.dayOfWeek} (${slot.period}): use intervalo real ou omita o período`,
        );
      }

      const isOvernight = slot.isOvernight ?? false;
      if (!isOvernight && slot.endMinutes <= slot.startMinutes) {
        throw new BadRequestException(
          `Horário inválido no dia ${slot.dayOfWeek} (${slot.period}): fim deve ser maior que início`,
        );
      }

      if (isOvernight && slot.endMinutes <= slot.startMinutes) {
        throw new BadRequestException(
          `Horário inválido no dia ${slot.dayOfWeek} (${slot.period}): turno pernoite exige fim após início`,
        );
      }
    }

    const keys = schedules.map(
      (slot) => `${slot.healthUserId ?? 'global'}-${slot.dayOfWeek}-${slot.period}`,
    );
    if (new Set(keys).size !== keys.length) {
      throw new BadRequestException('Não repita o mesmo dia e período nos horários');
    }

    this.validateScheduleOverlap(schedules);
  }

  private transitGapMinutes() {
    const value = Number(this.configAdmin.read().caregiverTransitGapMinutes);
    if (!Number.isFinite(value)) return 10;
    return Math.max(0, Math.min(180, Math.floor(value)));
  }

  private validateScheduleOverlap(schedules: ScheduleSlotInput[]) {
    try {
      assertCaregiverScheduleRules(schedules, this.transitGapMinutes());
    } catch (err) {
      throw new BadRequestException(err instanceof Error ? err.message : 'Horário inválido');
    }
  }

  async replaceMyDay(
    userId: string,
    dayOfWeek: number,
    slots: { healthUserId: string; startMinutes: number; endMinutes: number }[],
  ) {
    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId },
      include: { schedules: true, healthUsers: true, user: true },
    });
    if (!profile || profile.user.accountStatus !== 'ACTIVE') {
      throw new NotFoundException('Perfil de cuidador não encontrado');
    }

    const linked = new Set(profile.healthUsers.map((link) => link.healthUserId));
    for (const slot of slots) {
      if (!linked.has(slot.healthUserId)) {
        throw new BadRequestException('Titular não vinculado a este cuidador');
      }
    }

    const daySlots: ScheduleSlotInput[] = slots.map((slot) => ({
      dayOfWeek,
      period: periodFromStart(slot.startMinutes),
      startMinutes: slot.startMinutes,
      endMinutes: slot.endMinutes,
      healthUserId: slot.healthUserId,
      isOvernight: false,
    }));
    const otherDays: ScheduleSlotInput[] = profile.schedules
      .filter((slot) => slot.dayOfWeek !== dayOfWeek)
      .map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        period: slot.period,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
        healthUserId: slot.healthUserId,
        isOvernight: slot.isOvernight,
      }));

    this.validateSchedules([...otherDays, ...daySlots]);

    await this.prisma.$transaction(async (tx) => {
      await tx.caregiverScheduleSlot.deleteMany({
        where: { caregiverProfileId: profile.id, dayOfWeek },
      });
      if (daySlots.length > 0) {
        await tx.caregiverScheduleSlot.createMany({
          data: daySlots.map((slot) => ({
            caregiverProfileId: profile.id,
            dayOfWeek: slot.dayOfWeek,
            period: slot.period,
            startMinutes: slot.startMinutes,
            endMinutes: slot.endMinutes,
            healthUserId: slot.healthUserId,
            isOvernight: false,
          })),
        });
      }
    });

    return this.findMe(userId);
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
