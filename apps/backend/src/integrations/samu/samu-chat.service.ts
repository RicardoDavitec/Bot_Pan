import { ForbiddenException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SamuApiClient } from './samu-api.client';
import { SamuCapabilitiesService } from './samu-capabilities.service';
import { SAMU_CHAT_PATH } from './samu-capabilities.types';
import { parseSamuChatMessage, type SamuChatMessage } from './samu-chat';
import { resolveBotPanSosAuthorKind } from './samu-sos';
import { isCuidador } from '../../auth/profile';
import { CoverageGuardService } from '../../coverage-level/coverage-guard.service';

@Injectable()
export class SamuChatService {
  private readonly logger = new Logger(SamuChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly samuApi: SamuApiClient,
    private readonly capabilities: SamuCapabilitiesService,
    private readonly coverageGuard: CoverageGuardService,
  ) {}

  async list(userId: string, attendanceId: string, after?: string): Promise<SamuChatMessage[]> {
    await this.assertChatOn(userId);
    const qs = new URLSearchParams({ attendanceId });
    if (after) qs.set('after', after);
    const result = await this.samuApi.fetchJson<unknown>(`${SAMU_CHAT_PATH}?${qs.toString()}`);
    if (result.status === 403) {
      throw new ForbiddenException({ error: 'BOT_PAN_CHAT_OFF', message: 'Chat CRU recusado pelo SAMU' });
    }
    if (!result.ok || !Array.isArray(result.data)) {
      throw new ServiceUnavailableException({ error: 'BOT_PAN_CHAT_UNAVAILABLE', message: 'SAMU nao devolveu o chat' });
    }
    return result.data.map(parseSamuChatMessage).filter((row): row is SamuChatMessage => Boolean(row));
  }

  async post(userId: string, input: { attendanceId: string; body: string }): Promise<SamuChatMessage> {
    const user = await this.assertChatOn(userId);
    const ownsAttendance =
      (await this.prisma.panicEvent.count({
        where: { userId, samuAttendanceId: input.attendanceId },
      })) > 0;
    const authorKind = resolveBotPanSosAuthorKind({
      role: user.role,
      onBehalfOfOther: !ownsAttendance,
    });
    const displayName =
      isCuidador(user) ? `${user.name} (cuidador)`.trim() : user.name;
    const result = await this.samuApi.fetchJson<unknown>(SAMU_CHAT_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendanceId: input.attendanceId,
        botPanUserId: user.id,
        authorKind,
        displayName,
        body: input.body.trim(),
      }),
    });
    if (result.status === 403) {
      throw new ForbiddenException({ error: 'BOT_PAN_CHAT_OFF', message: 'Chat CRU recusado pelo SAMU' });
    }
    const parsed = result.ok ? parseSamuChatMessage(result.data) : null;
    if (!parsed) {
      this.logger.warn(`Chat SAMU falhou: HTTP ${result.status}`);
      throw new ServiceUnavailableException({
        error: 'BOT_PAN_CHAT_UNAVAILABLE',
        message: 'SAMU nao confirmou a mensagem',
      });
    }
    return parsed;
  }

  private async assertChatOn(userId: string) {
    await this.coverageGuard.require('samu', userId);
    const caps = await this.capabilities.getCapabilities();
    if (!caps.features.chat) {
      throw new ForbiddenException({
        error: 'BOT_PAN_CHAT_OFF',
        message: 'Chat CRU indisponivel (SAMU off)',
      });
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, role: true },
    });
    if (!user) throw new ForbiddenException('Usuario Bot_Pan nao encontrado');
    return user;
  }
}
