import { Prisma } from '@prisma/client';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SAMU_SOS_PATH } from './samu-capabilities.types';
import { CoverageGuardService } from '../../coverage-level/coverage-guard.service';
import {
  clampEventTypeToService,
  formatUserAddress,
  parseSamuSosResponse,
  patientServiceForSos,
  resolveBotPanSosAuthorKind,
  resolveSosEventType,
  type SamuSosResponse,
} from './samu-sos';
import { canTriggerOwnAlert, isCuidador, isStaff } from '../../auth/profile';

export type RequestSamuSosInput = {
  eventType?: string;
  latitude?: number;
  longitude?: number;
  occurrenceAddress?: string;
  /** CO2/CO3 — titular quando solicitante é cuidador ou contato explícito. */
  patientBotPanUserId?: string;
};

const userCadastroSelect = {
  id: true,
  name: true,
  phone: true,
  role: true,
  accountStatus: true,
  cpf: true,
  service: true,
  street: true,
  number: true,
  neighborhood: true,
  city: true,
  state: true,
  cep: true,
} as const;

type CadastroUser = Prisma.UserGetPayload<{ select: typeof userCadastroSelect }>;

export type SosPatientOption = {
  id: string;
  name: string;
  service: string | null;
  self: boolean;
};

@Injectable()
export class SamuSosService {
  private readonly logger = new Logger(SamuSosService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly samuApi: SamuApiClient,
    private readonly capabilities: SamuCapabilitiesService,
    private readonly coverageGuard: CoverageGuardService,
  ) {}

  async requestSos(userId: string, input: RequestSamuSosInput): Promise<SamuSosResponse> {
    // F2.S140.P3 — teto local (N4 ∩ SAMU) antes das flags remotas.
    await this.coverageGuard.require('samu', userId);
    const hintedType = resolveSosEventType(input.eventType);
    const caps = await this.capabilities.getCapabilities();
    const hintedOn = hintedType === 'HEALTH' ? caps.health.enabled : caps.panic.enabled;
    if (!caps.features.sos || (!hintedOn && !caps.health.enabled && !caps.panic.enabled)) {
      throw new ForbiddenException({
        error: 'BOT_PAN_SOS_OFF',
        message: 'Pedido de socorro indisponivel (SAMU off)',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userCadastroSelect,
    });
    if (!user) {
      throw new ForbiddenException('Usuario Bot_Pan nao encontrado');
    }

    const patient = await this.resolvePatient(user, input.patientBotPanUserId?.trim());
    const onBehalfOfOther = patient.id !== user.id;
    const authorKind = resolveBotPanSosAuthorKind({ role: user.role, onBehalfOfOther });

    const eventType =
      isCuidador(user) && onBehalfOfOther
        ? 'HEALTH'
        : clampEventTypeToService(patient.service, hintedType);
    const modeOn = eventType === 'HEALTH' ? caps.health.enabled : caps.panic.enabled;
    if (!modeOn) {
      throw new ForbiddenException({
        error: 'BOT_PAN_SOS_OFF',
        message: 'Pedido de socorro indisponivel (SAMU off)',
      });
    }

    const address = input.occurrenceAddress?.trim() || formatUserAddress(patient);
    const body = {
      botPanUserId: user.id,
      authorKind,
      eventType,
      latitude: Number.isFinite(input.latitude) ? input.latitude : undefined,
      longitude: Number.isFinite(input.longitude) ? input.longitude : undefined,
      callerPhone: user.phone ?? undefined,
      callerName: user.name,
      callerCpf: user.cpf,
      occurrenceAddress: address,
      occurrenceNeighborhood: patient.neighborhood ?? undefined,
      occurrenceCep: patient.cep ?? undefined,
      patientName: patient.name,
      patientCpf: patient.cpf,
      patientService: patientServiceForSos(patient.service),
    };

    const result = await this.samuApi.fetchJson<unknown>(SAMU_SOS_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (result.status === 403) {
      throw new ForbiddenException({
        error: 'BOT_PAN_SOS_OFF',
        message: 'Pedido de socorro recusado pelo SAMU',
      });
    }

    const parsed = result.ok ? parseSamuSosResponse(result.data) : null;
    if (!parsed) {
      this.logger.warn(`SOS SAMU falhou: HTTP ${result.status}`);
      const samuMsg =
        result.data && typeof result.data === 'object' && 'message' in result.data
          ? String((result.data as { message: unknown }).message)
          : null;
      throw new ServiceUnavailableException({
        error: 'BOT_PAN_SOS_UNAVAILABLE',
        message: samuMsg?.trim() || 'SAMU nao confirmou o pedido de socorro',
      });
    }
    return parsed;
  }

  /**
   * Paciente do SOS: o próprio titular/operador, ou um titular ligado por vínculo
   * ATIVO de contato ou por cuidador. Sem `patientBotPanUserId`, só resolve quando
   * houver exatamente um titular ligado.
   */
  /** PF1.P5 — opções «Para mim / Para <titular>» do APK (mesma regra do resolvedor). */
  async listPatientOptions(userId: string): Promise<SosPatientOption[]> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: userCadastroSelect });
    if (!user) throw new ForbiddenException('Usuario Bot_Pan nao encontrado');
    const supported = await this.findSupportedPatients(user, undefined);
    const options: SosPatientOption[] = [];
    if (canTriggerOwnAlert(user) || isStaff(user)) {
      options.push({ id: user.id, name: user.name, service: user.service, self: true });
    }
    for (const p of supported.values()) {
      if (p.id !== user.id) options.push({ id: p.id, name: p.name, service: p.service, self: false });
    }
    return options;
  }

  private async resolvePatient(user: CadastroUser, patientId: string | undefined) {
    const ownAlert = canTriggerOwnAlert(user) || isStaff(user);
    // Sem escolha explícita, o titular pede para si: um SOS nunca falha por falta de escolha.
    if (!patientId || patientId === user.id) {
      if (ownAlert) return user;
    }

    const patients = await this.findSupportedPatients(user, patientId);
    if (patients.size === 1) {
      return [...patients.values()][0];
    }
    if (patients.size === 0) {
      throw new ForbiddenException('Titular nao vinculado a este usuario');
    }
    throw new BadRequestException('patientBotPanUserId obrigatorio: ha mais de um titular vinculado');
  }

  /** Titulares que o usuário apoia: vínculo de contato ATIVO e, se cuidador, vínculo de cuidado. */
  private async findSupportedPatients(user: CadastroUser, patientId: string | undefined) {
    const [contactLinks, caregiverLinks] = await Promise.all([
      this.prisma.emergencyContact.findMany({
        where: {
          contactUserId: user.id,
          status: 'ATIVO',
          ...(patientId ? { userId: patientId } : {}),
        },
        select: { user: { select: userCadastroSelect } },
      }),
      isCuidador(user)
        ? this.prisma.caregiverHealthUser.findMany({
            where: {
              caregiverProfile: { userId: user.id },
              ...(patientId ? { healthUserId: patientId } : {}),
            },
            select: { healthUser: { select: userCadastroSelect } },
          })
        : Promise.resolve([]),
    ]);

    return new Map(
      [...contactLinks.map((l) => l.user), ...caregiverLinks.map((l) => l.healthUser)].map((p) => [p.id, p]),
    );
  }
}
