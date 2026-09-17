import { ForbiddenException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SAMU_SOS_PATH } from './samu-capabilities.types';
import {
  parseSamuSosResponse,
  resolveBotPanSosAuthorKind,
  resolveSosEventType,
  type SamuSosResponse,
} from './samu-sos';

export type RequestSamuSosInput = {
  eventType?: string;
  latitude: number;
  longitude: number;
  occurrenceAddress?: string;
};

@Injectable()
export class SamuSosService {
  private readonly logger = new Logger(SamuSosService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly samuApi: SamuApiClient,
    private readonly capabilities: SamuCapabilitiesService,
  ) {}

  async requestSos(userId: string, input: RequestSamuSosInput): Promise<SamuSosResponse> {
    const eventType = resolveSosEventType(input.eventType);
    const caps = await this.capabilities.getCapabilities();
    const modeOn = eventType === 'HEALTH' ? caps.health.enabled : caps.panic.enabled;
    if (!caps.features.sos || !modeOn) {
      throw new ForbiddenException({
        error: 'BOT_PAN_SOS_OFF',
        message: 'Pedido de socorro indisponivel (SAMU off)',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, phone: true, role: true },
    });
    if (!user) {
      throw new ForbiddenException('Usuario Bot_Pan nao encontrado');
    }

    const isContact = (await this.prisma.emergencyContact.count({ where: { contactUserId: userId } })) > 0;
    const body = {
      botPanUserId: user.id,
      authorKind: resolveBotPanSosAuthorKind({ role: user.role, isContact }),
      eventType,
      latitude: input.latitude,
      longitude: input.longitude,
      callerPhone: user.phone ?? undefined,
      callerName: user.name,
      occurrenceAddress: input.occurrenceAddress?.trim() || undefined,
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
