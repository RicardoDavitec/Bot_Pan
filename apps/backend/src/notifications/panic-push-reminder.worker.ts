import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import {
  mergeAppSettings,
  normalizePushReminderIntervalSeconds,
  normalizePushReminderMaxCount,
  type AppSettings,
} from '../admin/app-settings.types';
import { SETTINGS_PATH } from '../admin/config-path';
import { PrismaService } from '../prisma/prisma.service';
import { EmergencyExpoPushService } from './emergency-expo-push.service';

type OpenPanicEvent = {
  id: string;
  eventType: string;
  latitude: number;
  longitude: number;
  createdAt: Date;
  userId: string;
  addressStreet: string | null;
  addressNeighborhood: string | null;
  addressCity: string | null;
  addressState: string | null;
  user: { name: string | null; phone: string | null };
};

@Injectable()
export class PanicPushReminderWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PanicPushReminderWorkerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly emergencyExpoPush: EmergencyExpoPushService,
  ) {}

  onModuleInit() {
    const intervalMs = Number(process.env.PANIC_PUSH_REMINDER_POLL_MS ?? 15_000);
    const safeIntervalMs = Number.isFinite(intervalMs) && intervalMs >= 5_000 ? intervalMs : 15_000;

    void this.processReminders();

    this.timer = setInterval(() => {
      void this.processReminders();
    }, safeIntervalMs);

    this.logger.log(`Worker de reenvio push iniciado (poll=${safeIntervalMs}ms)`);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async processReminders() {
    if (this.running) return;
    this.running = true;

    try {
      const settings = this.readSettings();
      if (settings.panicPushReminderEnabled === false) return;

      const intervalSeconds = normalizePushReminderIntervalSeconds(
        settings.panicPushReminderIntervalSeconds,
      );
      const maxCount = normalizePushReminderMaxCount(settings.panicPushReminderMaxCount);

      const openEvents = await this.prisma.panicEvent.findMany({
        where: { status: 'OPEN' },
        select: {
          id: true,
          eventType: true,
          latitude: true,
          longitude: true,
          createdAt: true,
          userId: true,
          addressStreet: true,
          addressNeighborhood: true,
          addressCity: true,
          addressState: true,
          user: { select: { name: true, phone: true } },
        },
        orderBy: { createdAt: 'asc' },
        take: 50,
      });

      for (const event of openEvents) {
        await this.processEventReminders(event, intervalSeconds, maxCount);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao processar reenvios push: ${message}`);
    } finally {
      this.running = false;
    }
  }

  private async processEventReminders(
    event: OpenPanicEvent,
    intervalSeconds: number,
    maxCount: number,
  ) {
    const expoTokens = await this.resolveContactExpoTokens(event.userId);
    if (expoTokens.length === 0) return;

    const formattedAddress = [
      event.addressStreet,
      event.addressNeighborhood,
      event.addressCity,
      event.addressState,
    ]
      .filter(Boolean)
      .join(', ');

    const owner = { name: event.user.name, phone: event.user.phone };

    for (const tokenRow of expoTokens) {
      // S2.P1 (SUG-025): so a resposta declarada (reconhecer ou recusar) encerra os lembretes;
      // quem apenas abriu a tela continua sendo chamado.
      const answered = await this.prisma.panicEventAcknowledge.findUnique({
        where: {
          panicEventId_contactUserId: {
            panicEventId: event.id,
            contactUserId: tokenRow.userId,
          },
        },
        select: { id: true },
      });
      if (answered) continue;

      const sentCount = await this.prisma.panicNotificationLog.count({
        where: {
          panicEventId: event.id,
          targetUserId: tokenRow.userId,
          attemptType: 'EXPO_REMINDER',
          success: true,
        },
      });
      if (sentCount >= maxCount) continue;

      const dueAtMs = event.createdAt.getTime() + (sentCount + 1) * intervalSeconds * 1000;
      if (Date.now() < dueAtMs) continue;

      const recentAttempt = await this.prisma.panicNotificationLog.findFirst({
        where: {
          panicEventId: event.id,
          targetUserId: tokenRow.userId,
          attemptType: 'EXPO_REMINDER',
          createdAt: { gte: new Date(dueAtMs - 10_000) },
        },
        select: { id: true },
      });
      if (recentAttempt) continue;

      const entries = this.emergencyExpoPush.buildDualReminderEntries(
        tokenRow.token,
        tokenRow.userId,
        tokenRow.platform,
        event,
        owner,
        formattedAddress,
      );

      await this.emergencyExpoPush.sendEntries(event.id, entries);

      this.logger.log(
        `Reenvio push duplo evento=${event.id} contato=${tokenRow.userId} seq=${sentCount + 1}/${maxCount}`,
      );
    }
  }

  private async resolveContactExpoTokens(ownerUserId: string) {
    const links = await this.prisma.emergencyContact.findMany({
      where: { userId: ownerUserId, status: 'ATIVO' },
      select: { contactUserId: true },
    });

    const contactUserIds = Array.from(new Set(links.map((c) => c.contactUserId)));
    if (contactUserIds.length === 0) return [];

    const tokens = await this.prisma.deviceToken.findMany({
      where: { userId: { in: contactUserIds } },
      select: {
        userId: true,
        token: true,
        platform: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    const latestExpoByUser = new Map<string, (typeof tokens)[number]>();
    for (const row of tokens) {
      if (!/^ExponentPushToken\[.+\]$|^ExpoPushToken\[.+\]$/i.test(row.token)) continue;
      if (!latestExpoByUser.has(row.userId)) {
        latestExpoByUser.set(row.userId, row);
      }
    }

    return Array.from(latestExpoByUser.values());
  }

  private readSettings(): AppSettings {
    try {
      const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
      return mergeAppSettings(JSON.parse(raw) as AppSettings);
    } catch {
      return mergeAppSettings();
    }
  }
}
