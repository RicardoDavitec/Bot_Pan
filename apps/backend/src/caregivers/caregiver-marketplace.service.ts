import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigAdminService } from '../admin/config.service';
import { PrismaService } from '../prisma/prisma.service';
import { hasHealth } from '../auth/profile';
import {
  assertCaregiverScheduleRules,
  periodFromStart,
} from './caregiver-schedule-rules';
import type { CreateHireRequestDto, ScheduleWindowDto, SearchCaregiversDto } from './dto/caregiver-marketplace.dto';

type Actor = {
  id: string;
  name: string;
  role: string;
  service: string | null;
  contact?: boolean;
};

type TitularOption = { id: string; name: string; service: string };

@Injectable()
export class CaregiverMarketplaceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configAdmin: ConfigAdminService,
  ) {}

  transitGapMinutes() {
    const value = Number(this.configAdmin.read().caregiverTransitGapMinutes);
    if (!Number.isFinite(value)) return 10;
    return Math.max(0, Math.min(180, Math.floor(value)));
  }

  async searchContext(actor: Actor) {
    const titulars = await this.listTitularOptions(actor);
    return { titulars, transitGapMinutes: this.transitGapMinutes() };
  }

  async search(actor: Actor, dto: SearchCaregiversDto) {
    const titular = await this.resolveTitular(actor, dto.titularUserId);
    const windows = this.normalizeWindows(dto.windows);
    const name = dto.name?.trim().toLowerCase() ?? '';

    const profiles = await this.prisma.caregiverProfile.findMany({
      where: { user: { accountStatus: 'ACTIVE', role: 'CUIDADOR' } },
      include: {
        user: { select: { id: true, name: true, phone: true } },
        schedules: true,
      },
    });

    const days = windows.map((window) => {
      const matches: {
        caregiverUserId: string;
        caregiverName: string;
        phone: string | null;
        startMinutes: number;
        endMinutes: number;
        slotId: string;
      }[] = [];

      for (const profile of profiles) {
        if (name && !profile.user.name.toLowerCase().includes(name)) continue;
        for (const slot of profile.schedules) {
          if (slot.dayOfWeek !== window.dayOfWeek) continue;
          if (slot.healthUserId && slot.healthUserId !== titular.id) continue;
          if (slot.healthUserId === titular.id) continue;
          const covers =
            window.startMinutes == null ||
            (slot.startMinutes <= window.startMinutes && slot.endMinutes >= (window.endMinutes as number));
          if (!covers) continue;
          matches.push({
            caregiverUserId: profile.user.id,
            caregiverName: profile.user.name,
            phone: profile.user.phone,
            startMinutes: window.startMinutes ?? slot.startMinutes,
            endMinutes: window.endMinutes ?? slot.endMinutes,
            slotId: slot.id,
          });
        }
      }

      matches.sort((a, b) => a.startMinutes - b.startMinutes || a.caregiverName.localeCompare(b.caregiverName));
      return { dayOfWeek: window.dayOfWeek, matches };
    });

    return { titular: { id: titular.id, name: titular.name }, days };
  }

  async createHire(actor: Actor, dto: CreateHireRequestDto) {
    const titular = await this.resolveTitular(actor, dto.titularUserId);
    if (dto.endMinutes <= dto.startMinutes) {
      throw new BadRequestException('Fim do horário deve ser maior que o início');
    }

    const profile = await this.prisma.caregiverProfile.findFirst({
      where: { userId: dto.caregiverUserId, user: { accountStatus: 'ACTIVE', role: 'CUIDADOR' } },
      include: { schedules: true },
    });
    if (!profile) throw new NotFoundException('Cuidador não encontrado');

    const fits = profile.schedules.some(
      (slot) =>
        slot.dayOfWeek === dto.dayOfWeek &&
        !slot.healthUserId &&
        slot.startMinutes <= dto.startMinutes &&
        slot.endMinutes >= dto.endMinutes,
    );
    if (!fits) {
      throw new BadRequestException('Horário fora da disponibilidade livre do cuidador');
    }

    const existing = await this.prisma.caregiverHireRequest.findFirst({
      where: {
        titularUserId: titular.id,
        caregiverUserId: dto.caregiverUserId,
        dayOfWeek: dto.dayOfWeek,
        startMinutes: dto.startMinutes,
        endMinutes: dto.endMinutes,
        status: 'PENDING',
      },
    });
    if (existing) return this.mapHire(existing.id);

    const created = await this.prisma.caregiverHireRequest.create({
      data: {
        titularUserId: titular.id,
        caregiverUserId: dto.caregiverUserId,
        requestedByUserId: actor.id,
        dayOfWeek: dto.dayOfWeek,
        startMinutes: dto.startMinutes,
        endMinutes: dto.endMinutes,
      },
    });
    return this.mapHire(created.id);
  }

  async listAssignments(actor: Actor) {
    const titulars = await this.listTitularOptions(actor);
    if (titulars.length === 0) return [];
    const titularIds = titulars.map((item) => item.id);
    const links = await this.prisma.caregiverHealthUser.findMany({
      where: { healthUserId: { in: titularIds }, caregiverProfile: { user: { accountStatus: 'ACTIVE', role: 'CUIDADOR' } } },
      include: {
        healthUser: { select: { id: true, name: true } },
        caregiverProfile: {
          include: {
            user: { select: { id: true, name: true, phone: true, email: true } },
            schedules: { where: { healthUserId: { in: titularIds } } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return links.map((link) => ({
      titular: link.healthUser,
      caregiverUserId: link.caregiverProfile.user.id,
      name: link.caregiverProfile.user.name,
      phone: link.caregiverProfile.user.phone,
      email: link.caregiverProfile.user.email,
      slots: link.caregiverProfile.schedules
        .filter((slot) => slot.healthUserId === link.healthUserId)
        .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startMinutes - b.startMinutes)
        .map((slot) => ({
          dayOfWeek: slot.dayOfWeek,
          startMinutes: slot.startMinutes,
          endMinutes: slot.endMinutes,
          period: slot.period,
        })),
    }));
  }

  async removeAssignment(actor: Actor, caregiverUserId: string, titularUserId?: string) {
    const titular = await this.resolveTitular(actor, titularUserId);
    const profile = await this.prisma.caregiverProfile.findFirst({
      where: { userId: caregiverUserId },
      select: { id: true },
    });
    if (!profile) throw new NotFoundException('Cuidador não encontrado');

    const existing = await this.prisma.caregiverHealthUser.findFirst({
      where: { caregiverProfileId: profile.id, healthUserId: titular.id },
      select: { id: true },
    });
    if (!existing) throw new NotFoundException('Vínculo não encontrado');

    await this.prisma.$transaction([
      this.prisma.caregiverHealthUser.delete({ where: { id: existing.id } }),
      this.prisma.caregiverScheduleSlot.deleteMany({
        where: { caregiverProfileId: profile.id, healthUserId: titular.id },
      }),
      this.prisma.caregiverHireRequest.deleteMany({
        where: { caregiverUserId, titularUserId: titular.id, status: 'PENDING' },
      }),
    ]);
    return { ok: true };
  }

  async cancelHire(actor: Actor, requestId: string) {
    const request = await this.prisma.caregiverHireRequest.findUnique({ where: { id: requestId } });
    if (!request) throw new NotFoundException('Solicitação não encontrada');
    const titulars = await this.listTitularOptions(actor);
    if (!titulars.some((item) => item.id === request.titularUserId)) {
      throw new ForbiddenException('Solicitação de outro titular');
    }
    if (request.status !== 'PENDING') throw new BadRequestException('Solicitação já respondida');
    await this.prisma.caregiverHireRequest.delete({ where: { id: requestId } });
    return { ok: true };
  }

  async listHires(actor: Actor) {
    if (actor.role === 'CUIDADOR') {
      const rows = await this.prisma.caregiverHireRequest.findMany({
        where: { caregiverUserId: actor.id },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
      return Promise.all(rows.map((row) => this.mapHire(row.id)));
    }

    const titulars = await this.listTitularOptions(actor);
    const rows = await this.prisma.caregiverHireRequest.findMany({
      where: { titularUserId: { in: titulars.map((item) => item.id) } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return Promise.all(rows.map((row) => this.mapHire(row.id)));
  }

  async acceptHire(caregiverUserId: string, requestId: string) {
    return this.respondHire(caregiverUserId, requestId, 'ACCEPTED');
  }

  async rejectHire(caregiverUserId: string, requestId: string) {
    return this.respondHire(caregiverUserId, requestId, 'REJECTED');
  }

  async listMessages(actor: Actor, caregiverUserId: string, titularUserId?: string) {
    const titular = await this.resolveChatTitular(actor, caregiverUserId, titularUserId);
    const rows = await this.prisma.caregiverDirectMessage.findMany({
      where: { caregiverUserId, titularUserId: titular.id },
      orderBy: { createdAt: 'asc' },
      take: 200,
      include: { author: { select: { id: true, name: true } } },
    });
    return {
      titularUserId: titular.id,
      caregiverUserId,
      messages: rows.map((row) => ({
        id: row.id,
        body: row.body,
        authorUserId: row.authorUserId,
        authorName: row.author.name,
        createdAt: row.createdAt,
      })),
    };
  }

  async sendMessage(actor: Actor, caregiverUserId: string, body: string, titularUserId?: string) {
    const titular = await this.resolveChatTitular(actor, caregiverUserId, titularUserId);
    const text = body.trim();
    if (!text) throw new BadRequestException('Mensagem vazia');
    const created = await this.prisma.caregiverDirectMessage.create({
      data: {
        titularUserId: titular.id,
        caregiverUserId,
        authorUserId: actor.id,
        body: text,
      },
      include: { author: { select: { id: true, name: true } } },
    });
    return {
      id: created.id,
      body: created.body,
      authorUserId: created.authorUserId,
      authorName: created.author.name,
      createdAt: created.createdAt,
      titularUserId: titular.id,
      caregiverUserId,
    };
  }

  private async respondHire(caregiverUserId: string, requestId: string, status: 'ACCEPTED' | 'REJECTED') {
    const request = await this.prisma.caregiverHireRequest.findUnique({ where: { id: requestId } });
    if (!request || request.caregiverUserId !== caregiverUserId) {
      throw new NotFoundException('Solicitação não encontrada');
    }
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Solicitação já respondida');
    }

    if (status === 'REJECTED') {
      await this.prisma.caregiverHireRequest.update({
        where: { id: requestId },
        data: { status, respondedAt: new Date() },
      });
      return this.mapHire(requestId);
    }

    const profile = await this.prisma.caregiverProfile.findUnique({
      where: { userId: caregiverUserId },
      include: { schedules: true },
    });
    if (!profile) throw new NotFoundException('Perfil de cuidador não encontrado');

    const covering = profile.schedules.find(
      (slot) =>
        slot.dayOfWeek === request.dayOfWeek &&
        !slot.healthUserId &&
        slot.startMinutes <= request.startMinutes &&
        slot.endMinutes >= request.endMinutes,
    );
    if (!covering) {
      throw new BadRequestException('A disponibilidade livre não cobre mais este horário');
    }

    const pieces: {
      dayOfWeek: number;
      period: 'MORNING' | 'AFTERNOON' | 'EVENING';
      startMinutes: number;
      endMinutes: number;
      healthUserId: string | null;
      isOvernight: boolean;
    }[] = [];

    if (covering.startMinutes < request.startMinutes) {
      pieces.push({
        dayOfWeek: request.dayOfWeek,
        period: covering.period,
        startMinutes: covering.startMinutes,
        endMinutes: request.startMinutes,
        healthUserId: null,
        isOvernight: false,
      });
    }
    pieces.push({
      dayOfWeek: request.dayOfWeek,
      period: periodFromStart(request.startMinutes),
      startMinutes: request.startMinutes,
      endMinutes: request.endMinutes,
      healthUserId: request.titularUserId,
      isOvernight: false,
    });
    if (covering.endMinutes > request.endMinutes) {
      pieces.push({
        dayOfWeek: request.dayOfWeek,
        period: covering.period,
        startMinutes: request.endMinutes,
        endMinutes: covering.endMinutes,
        healthUserId: null,
        isOvernight: false,
      });
    }

    const remaining = profile.schedules
      .filter((slot) => slot.id !== covering.id)
      .map((slot) => ({
        dayOfWeek: slot.dayOfWeek,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
        healthUserId: slot.healthUserId,
      }));
    try {
      assertCaregiverScheduleRules([...remaining, ...pieces], this.transitGapMinutes());
    } catch (err) {
      throw new BadRequestException(err instanceof Error ? err.message : 'Horário inválido');
    }

    const duplicatePeriod = profile.schedules.some(
      (slot) =>
        slot.id !== covering.id &&
        slot.healthUserId === request.titularUserId &&
        slot.dayOfWeek === request.dayOfWeek &&
        slot.period === periodFromStart(request.startMinutes),
    );
    if (duplicatePeriod) {
      throw new BadRequestException(
        'Este titular já tem um bloco nesse período do dia. Ajuste a escala antes de aceitar.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.caregiverScheduleSlot.delete({ where: { id: covering.id } });
      await tx.caregiverScheduleSlot.createMany({
        data: pieces.map((piece) => ({
          caregiverProfileId: profile.id,
          ...piece,
        })),
      });
      await tx.caregiverHealthUser.upsert({
        where: {
          caregiverProfileId_healthUserId: {
            caregiverProfileId: profile.id,
            healthUserId: request.titularUserId,
          },
        },
        create: { caregiverProfileId: profile.id, healthUserId: request.titularUserId },
        update: {},
      });
      await tx.caregiverHireRequest.update({
        where: { id: requestId },
        data: { status: 'ACCEPTED', respondedAt: new Date() },
      });
    });

    return this.mapHire(requestId);
  }

  private async mapHire(id: string) {
    const row = await this.prisma.caregiverHireRequest.findUniqueOrThrow({
      where: { id },
      include: {
        titular: { select: { id: true, name: true } },
        caregiver: { select: { id: true, name: true, phone: true } },
      },
    });
    return {
      id: row.id,
      status: row.status,
      dayOfWeek: row.dayOfWeek,
      startMinutes: row.startMinutes,
      endMinutes: row.endMinutes,
      createdAt: row.createdAt,
      respondedAt: row.respondedAt,
      titular: row.titular,
      caregiver: { id: row.caregiver.id, name: row.caregiver.name, phone: row.caregiver.phone },
    };
  }

  private normalizeWindows(windows: ScheduleWindowDto[]) {
    if (!windows?.length) {
      throw new BadRequestException('Informe ao menos um dia');
    }
    return windows.map((window) => {
      const hasStart = window.startMinutes != null;
      const hasEnd = window.endMinutes != null;
      if (hasStart !== hasEnd) {
        throw new BadRequestException('Informe início e fim, ou deixe os dois em branco');
      }
      if (hasStart && (window.endMinutes as number) <= (window.startMinutes as number)) {
        throw new BadRequestException('Fim do horário deve ser maior que o início');
      }
      return window;
    });
  }

  private async listTitularOptions(actor: Actor): Promise<TitularOption[]> {
    const seen = new Set<string>();
    const titulars: TitularOption[] = [];
    if (hasHealth(actor) && actor.role === 'TITULAR' && actor.service) {
      seen.add(actor.id);
      titulars.push({ id: actor.id, name: actor.name, service: actor.service });
    }
    const links = await this.prisma.emergencyContact.findMany({
      where: { contactUserId: actor.id, status: 'ATIVO' },
      include: { user: { select: { id: true, name: true, service: true, accountStatus: true } } },
    });
    for (const link of links) {
      const owner = link.user;
      if (owner.accountStatus !== 'ACTIVE' || !owner.service) continue;
      if (owner.service !== 'HEALTH' && owner.service !== 'BOTH') continue;
      if (seen.has(owner.id)) continue;
      seen.add(owner.id);
      titulars.push({ id: owner.id, name: owner.name, service: owner.service });
    }
    return titulars;
  }

  private async resolveTitular(actor: Actor, titularUserId?: string) {
    const titulars = await this.listTitularOptions(actor);
    if (titulars.length === 0) {
      throw new ForbiddenException('Somente titular saúde ou contato de um titular saúde pode buscar cuidador');
    }
    if (titularUserId) {
      const found = titulars.find((item) => item.id === titularUserId);
      if (!found) throw new ForbiddenException('Titular não vinculado a este usuário');
      return found;
    }
    if (titulars.length === 1) return titulars[0];
    throw new BadRequestException('Informe o titular');
  }

  private async resolveChatTitular(actor: Actor, caregiverUserId: string, titularUserId?: string) {
    const caregiver = await this.prisma.user.findFirst({
      where: { id: caregiverUserId, role: 'CUIDADOR', accountStatus: 'ACTIVE' },
      select: { id: true },
    });
    if (!caregiver) throw new NotFoundException('Cuidador não encontrado');

    if (actor.role === 'CUIDADOR') {
      if (actor.id !== caregiverUserId) {
        throw new ForbiddenException('Chat de outro cuidador');
      }
      if (!titularUserId) throw new BadRequestException('Informe o titular');
      const titular = await this.prisma.user.findFirst({
        where: { id: titularUserId, accountStatus: 'ACTIVE', role: 'TITULAR', service: { in: ['HEALTH', 'BOTH'] } },
        select: { id: true, name: true, service: true },
      });
      if (!titular) throw new NotFoundException('Titular não encontrado');
      return titular;
    }

    return this.resolveTitular(actor, titularUserId);
  }
}
