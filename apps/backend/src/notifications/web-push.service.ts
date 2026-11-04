import { Injectable, Logger } from '@nestjs/common';
import webpush from 'web-push';
import { PrismaService } from '../prisma/prisma.service';
import { SaveWebPushSubscriptionDto } from './dto/save-web-push-subscription.dto';

export type WebPushAlert = {
  userIds: string[];
  panicEventId: string;
  eventType?: string | null;
  /** RN-044: contatos precisam saber se o titular esta camuflado. */
  triggerMode?: string | null;
  ownerName?: string | null;
  attemptType?: 'WEB_PUSH' | 'WEB_PUSH_REMINDER';
};

@Injectable()
export class WebPushService {
  private readonly logger = new Logger(WebPushService.name);
  private readonly configured: boolean;

  constructor(private readonly prisma: PrismaService) {
    const publicKey = process.env.VAPID_PUBLIC_KEY?.trim() ?? '';
    const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() ?? '';
    const subject = (process.env.VAPID_SUBJECT?.trim() || 'https://panico.franca.sp.gov.br').replace(/\/$/, '');
    this.configured = publicKey.length > 20 && privateKey.length > 20;
    if (!this.configured) {
      this.logger.warn('Web Push desligado: VAPID_PUBLIC_KEY ou VAPID_PRIVATE_KEY ausente');
      return;
    }
    webpush.setVapidDetails(subject, publicKey, privateKey);
    this.logger.log('Web Push VAPID configurado');
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async save(userId: string, dto: SaveWebPushSubscriptionDto, userAgent?: string) {
    const endpoint = dto.endpoint.trim();
    if (!endpoint.startsWith('https://')) {
      throw new Error('endpoint Web Push precisa ser https');
    }
    return this.prisma.webPushSubscription.upsert({
      where: { endpoint },
      update: {
        userId,
        p256dh: dto.p256dh.trim(),
        auth: dto.auth.trim(),
        userAgent: dto.userAgent?.trim() || userAgent || null,
      },
      create: {
        userId,
        endpoint,
        p256dh: dto.p256dh.trim(),
        auth: dto.auth.trim(),
        userAgent: dto.userAgent?.trim() || userAgent || null,
      },
      select: { id: true, endpoint: true },
    });
  }

  async remove(userId: string, endpoint: string) {
    await this.prisma.webPushSubscription.deleteMany({
      where: { userId, endpoint: endpoint.trim() },
    });
    return { message: 'Inscricao Web Push removida' };
  }

  /** Envia para inscricoes dos usuarios informados. Quem nao tem inscricao nao gera log. */
  async sendPanicAlert(alert: WebPushAlert): Promise<number> {
    if (!this.configured || alert.userIds.length === 0) return 0;
    const subs = await this.prisma.webPushSubscription.findMany({
      where: { userId: { in: alert.userIds } },
      select: { id: true, userId: true, endpoint: true, p256dh: true, auth: true },
    });
    if (subs.length === 0) return 0;

    const camouflaged = alert.triggerMode === 'CAMOUFLAGE';
    const title = alert.eventType === 'HEALTH' ? 'Alerta de saude' : 'Alerta de panico';
    const who = alert.ownerName?.trim() || 'Uma pessoa';
    const camo = camouflaged ? ' Titular em modo camuflado.' : '';
    const body =
      alert.eventType === 'HEALTH'
        ? `${who} acionou um evento de saude.${camo} Abra o VitaGuard.`
        : `${who} acionou um alerta de panico.${camo} Abra o VitaGuard.`;
    const payload = JSON.stringify({
      title,
      body,
      eventId: alert.panicEventId,
      triggerMode: alert.triggerMode ?? 'DEFAULT',
      camouflage: camouflaged,
      url: `/pwa/recebidos?evento=${encodeURIComponent(alert.panicEventId)}`,
    });
    const attemptType = alert.attemptType ?? 'WEB_PUSH';
    let accepted = 0;

    for (const sub of subs) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload,
          { TTL: 60 * 60, urgency: 'high' },
        );
        accepted += 1;
        await this.prisma.panicNotificationLog.create({
          data: {
            panicEventId: alert.panicEventId,
            targetToken: sub.endpoint.slice(0, 500),
            targetUserId: sub.userId,
            platform: 'web',
            attemptType,
            receiptStatus: 'OK',
            success: true,
          },
        });
      } catch (error: unknown) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        const message = error instanceof Error ? error.message : String(error);
        if (statusCode === 404 || statusCode === 410) {
          await this.prisma.webPushSubscription.deleteMany({ where: { id: sub.id } });
        }
        this.logger.warn(`Web Push falhou user=${sub.userId} status=${statusCode ?? 'n/a'}: ${message}`);
        await this.prisma.panicNotificationLog.create({
          data: {
            panicEventId: alert.panicEventId,
            targetToken: sub.endpoint.slice(0, 500),
            targetUserId: sub.userId,
            platform: 'web',
            attemptType,
            receiptStatus: 'ERROR',
            success: false,
            error: `web_push_${statusCode ?? 'error'}: ${message}`.slice(0, 500),
          },
        });
      }
    }

    return accepted;
  }
}
