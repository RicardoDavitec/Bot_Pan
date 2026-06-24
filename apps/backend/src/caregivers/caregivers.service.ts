import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeEmail } from '../auth/auth-credentials.util';
import { CreateCaregiverDto, UpdateCaregiverDto } from './dto';

const userSelect = {
  id: true,
  name: true,
  email: true,
  cpf: true,
  phone: true,
  role: true,
  accountStatus: true,
  active: true,
  createdAt: true,
} as const;

function mapCaregiver(profile: {
  id: string;
  userId: string;
  notes: string | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    cpf: string;
    phone: string | null;
    role: string;
    accountStatus: string;
    active: boolean;
    createdAt: Date;
  };
  schedules: {
    id: string;
    dayOfWeek: number;
    period: string;
    startMinutes: number;
    endMinutes: number;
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
    userActive: profile.user.active,
    active: profile.active,
    notes: profile.notes,
    schedules: profile.schedules
      .slice()
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.period.localeCompare(b.period))
      .map((slot) => ({
        id: slot.id,
        dayOfWeek: slot.dayOfWeek,
        period: slot.period,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
      })),
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

@Injectable()
export class CaregiversService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const profiles = await this.prisma.caregiverProfile.findMany({
      include: {
        user: { select: userSelect },
        schedules: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return profiles.map(mapCaregiver);
  }

  async create(dto: CreateCaregiverDto) {
    this.validateSchedules(dto.schedules);
    await this.ensureUniqueFields(dto.email, dto.cpf);

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const profile = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email: normalizeEmail(dto.email),
          cpf: dto.cpf,
          phone: dto.phone,
          passwordHash,
          role: 'CUIDADOR',
          accountStatus: 'ACTIVE',
          active: dto.active ?? true,
          registrationSource: 'ASSISTED_PANEL',
        },
        select: userSelect,
      });

      const createdProfile = await tx.caregiverProfile.create({
        data: {
          userId: user.id,
          notes: dto.notes,
          active: dto.active ?? true,
        },
      });

      await tx.caregiverScheduleSlot.createMany({
        data: dto.schedules.map((slot) => ({
          caregiverProfileId: createdProfile.id,
          dayOfWeek: slot.dayOfWeek,
          period: slot.period,
          startMinutes: slot.startMinutes,
          endMinutes: slot.endMinutes,
        })),
      });

      return tx.caregiverProfile.findUniqueOrThrow({
        where: { id: createdProfile.id },
        include: {
          user: { select: userSelect },
          schedules: true,
        },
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

    if (dto.schedules) {
      this.validateSchedules(dto.schedules);
    }

    if (dto.email) {
      await this.ensureUniqueFields(dto.email, undefined, existing.userId);
    }

    if (dto.cpf) {
      await this.ensureUniqueFields(undefined, dto.cpf, existing.userId);
    }

    const profile = await this.prisma.$transaction(async (tx) => {
      const userData: Record<string, unknown> = {
        name: dto.name,
        email: dto.email ? normalizeEmail(dto.email) : undefined,
        cpf: dto.cpf,
        phone: dto.phone,
        active: dto.active,
      };

      if (dto.password) {
        userData.passwordHash = await bcrypt.hash(dto.password, 10);
      }

      await tx.user.update({
        where: { id: existing.userId },
        data: userData,
      });

      await tx.caregiverProfile.update({
        where: { id },
        data: {
          notes: dto.notes,
          active: dto.active,
        },
      });

      if (dto.schedules) {
        await tx.caregiverScheduleSlot.deleteMany({
          where: { caregiverProfileId: id },
        });

        await tx.caregiverScheduleSlot.createMany({
          data: dto.schedules.map((slot) => ({
            caregiverProfileId: id,
            dayOfWeek: slot.dayOfWeek,
            period: slot.period,
            startMinutes: slot.startMinutes,
            endMinutes: slot.endMinutes,
          })),
        });
      }

      return tx.caregiverProfile.findUniqueOrThrow({
        where: { id },
        include: {
          user: { select: userSelect },
          schedules: true,
        },
      });
    });

    return mapCaregiver(profile);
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

  private validateSchedules(
    schedules: {
      dayOfWeek: number;
      period: string;
      startMinutes: number;
      endMinutes: number;
    }[],
  ) {
    for (const slot of schedules) {
      if (slot.endMinutes <= slot.startMinutes) {
        throw new BadRequestException(
          `Horário inválido no dia ${slot.dayOfWeek} (${slot.period}): fim deve ser maior que início`,
        );
      }
    }

    const keys = schedules.map((slot) => `${slot.dayOfWeek}-${slot.period}`);
    if (new Set(keys).size !== keys.length) {
      throw new BadRequestException('Não repita o mesmo dia e período nos horários');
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
