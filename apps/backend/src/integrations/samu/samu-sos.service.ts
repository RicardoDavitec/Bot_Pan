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
import {
  clampEventTypeToService,
  formatUserAddress,
  parseSamuSosResponse,
  patientServiceForSos,
  resolveBotPanSosAuthorKind,
  resolveSosEventType,
  type SamuSosResponse,
} from './samu-sos';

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
  cpf: true,
  service: true,
  street: true,
  number: true,
  neighborhood: true,
  city: true,
  state: true,
  cep: true,
} as const;

@Injectable()
export class SamuSosService {
  private readonly logger = new Logger(SamuSosService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly samuApi: SamuApiClient,
    private readonly capabilities: SamuCapabilitiesService,
  ) {}

  async requestSos(userId: string, input: RequestSamuSosInput): Promise<SamuSosResponse> {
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

    let patient = user;
    let authorKind = resolveBotPanSosAuthorKind({ role: user.role, isContact: false });

    if (user.role === 'CUIDADOR') {
      const patientId = input.patientBotPanUserId?.trim();
      if (!patientId) {
        throw new BadRequestException('patientBotPanUserId obrigatorio para cuidador');
      }
      const link = await this.prisma.caregiverHealthUser.findFirst({
        where: {
          healthUserId: patientId,
          caregiverProfile: { userId, active: true },
        },
        select: { healthUser: { select: userCadastroSelect } },
      });
      if (!link?.healthUser) {
        throw new ForbiddenException('Titular nao vinculado a este cuidador');
      }
      patient = link.healthUser;
      authorKind = 'CONTACT';
    } else {
      const contactLink = await this.prisma.emergencyContact.findFirst({
        where: { contactUserId: userId, leftAt: null },
        select: { user: { select: userCadastroSelect } },
      });
      const isContact = Boolean(contactLink);
      authorKind = resolveBotPanSosAuthorKind({ role: user.role, isContact });
      if (authorKind === 'CONTACT' && contactLink?.user) {
        patient = contactLink.user;
      }
    }

    const eventType =
      user.role === 'CUIDADOR'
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
}
