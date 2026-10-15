import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_SEARCH_LOG_DAYS = 90;
const POLL_MS = 6 * 60 * 60 * 1000;

export function searchLogRetentionDays(): number {
  const parsed = Number(process.env.SEARCH_LOG_RETENTION_DAYS);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : DEFAULT_SEARCH_LOG_DAYS;
}

/**
 * S3.P4 (SUG-023): `ContactSearchLog` guarda busca por nome e CPF (dado pessoal); expurgo obrigatorio
 * apos `SEARCH_LOG_RETENTION_DAYS`. O audio vencido ja e expurgado por `AudioRetentionWorkerService`.
 */
@Injectable()
export class DataRetentionWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DataRetentionWorkerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    if (process.env.NODE_ENV === 'test') return;
    void this.purgeSearchLogs();
    this.timer = setInterval(() => void this.purgeSearchLogs(), POLL_MS);
    this.logger.log(`Retencao ContactSearchLog: ${searchLogRetentionDays()} dias (verificacao a cada 6 h)`);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  async purgeSearchLogs(now = new Date()): Promise<number> {
    try {
      const limit = new Date(now.getTime() - searchLogRetentionDays() * 86_400_000);
      const { count } = await this.prisma.contactSearchLog.deleteMany({ where: { createdAt: { lt: limit } } });
      if (count > 0) this.logger.log(`Expurgo ContactSearchLog: ${count} registros anteriores a ${limit.toISOString()}`);
      return count;
    } catch (err) {
      this.logger.warn(`Expurgo ContactSearchLog falhou: ${err instanceof Error ? err.message : String(err)}`);
      return 0;
    }
  }
}
