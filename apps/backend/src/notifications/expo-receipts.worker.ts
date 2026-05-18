import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type ExpoReceiptPayload = {
  status?: 'ok' | 'error';
  message?: string;
  details?: {
    error?: string;
    [key: string]: unknown;
  };
};

@Injectable()
export class ExpoReceiptsWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ExpoReceiptsWorkerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const intervalMs = Number(process.env.EXPO_RECEIPTS_POLL_MS ?? 30_000);
    const safeIntervalMs = Number.isFinite(intervalMs) && intervalMs >= 5_000 ? intervalMs : 30_000;

    void this.processPendingReceipts();

    this.timer = setInterval(() => {
      void this.processPendingReceipts();
    }, safeIntervalMs);

    this.logger.log(`Worker de receipts Expo iniciado (intervalo=${safeIntervalMs}ms)`);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async processPendingReceipts() {
    if (this.running) return;
    this.running = true;

    try {
      const pendingLogs = await this.prisma.panicNotificationLog.findMany({
        where: {
          attemptType: 'EXPO_RESPONSE',
          success: true,
          receiptStatus: 'PENDING',
          expoTicketId: { not: null },
        },
        orderBy: { createdAt: 'asc' },
        take: 50,
        select: {
          id: true,
          expoTicketId: true,
          targetToken: true,
        },
      });

      if (pendingLogs.length === 0) return;

      const ticketIds = Array.from(
        new Set(
          pendingLogs
            .map((log) => log.expoTicketId)
            .filter((id): id is string => !!id),
        ),
      );

      if (ticketIds.length === 0) return;

      const response = await fetch('https://exp.host/--/api/v2/push/getReceipts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ ids: ticketIds }),
      });

      if (!response.ok) {
        this.logger.warn(`Expo receipts respondeu com HTTP ${response.status}`);
        return;
      }

      const payload = (await response.json().catch(() => ({}))) as {
        data?: Record<string, ExpoReceiptPayload>;
      };

      const receiptsById = payload.data ?? {};

      for (const log of pendingLogs) {
        if (!log.expoTicketId) continue;

        const receipt = receiptsById[log.expoTicketId];
        if (!receipt) continue;

        const status = receipt.status ?? 'error';
        const errorText = receipt.message ?? receipt.details?.error ?? null;
        const receiptDetails = {
          message: receipt.message ?? '',
          details: receipt.details ?? {},
          rawStatus: status,
        };

        await this.prisma.panicNotificationLog.update({
          where: { id: log.id },
          data: {
            receiptStatus: status,
            receiptDetails: receiptDetails as any,
            receiptCheckedAt: new Date(),
            success: status === 'ok',
            error: status === 'ok' ? null : errorText,
          },
        });

        if (status === 'error' && this.isInvalidTokenError(errorText, receipt.details)) {
          await this.prisma.deviceToken.deleteMany({
            where: {
              token: log.targetToken,
            },
          });
          this.logger.warn(`Token Expo inválido removido: ${log.targetToken}`);
        }
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha ao processar receipts Expo: ${message}`);
    } finally {
      this.running = false;
    }
  }

  private isInvalidTokenError(message: string | null, details?: Record<string, unknown> | null) {
    const combined = [message, details?.error ? String(details.error) : null]
      .filter((part): part is string => !!part)
      .join(' ')
      .toLowerCase();

    return (
      combined.includes('devicenotregistered') ||
      combined.includes('device not registered') ||
      combined.includes('invalid credentials') ||
      combined.includes('push token')
    );
  }
}