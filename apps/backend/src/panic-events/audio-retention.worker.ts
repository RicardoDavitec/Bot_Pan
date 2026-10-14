import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { rm } from 'fs/promises';
import { basename, join } from 'path';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { panicAudioDir } from './panic-audio.paths';

const DEFAULT_RETENTION_DAYS = 365;
const POLL_MS = 6 * 60 * 60 * 1000;
const BATCH = 200;

export function audioRetentionDays(): number {
  const parsed = Number(process.env.AUDIO_RETENTION_DAYS);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : DEFAULT_RETENTION_DAYS;
}

/**
 * S1.P5 (SUG-014): prazo de retenção do áudio de emergência (LGPD). Expurga arquivo e
 * referência dos eventos mais antigos que `AUDIO_RETENTION_DAYS` e audita cada expurgo.
 */
@Injectable()
export class AudioRetentionWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AudioRetentionWorkerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  onModuleInit() {
    if (process.env.NODE_ENV === 'test') return;
    void this.purgeExpired();
    this.timer = setInterval(() => void this.purgeExpired(), POLL_MS);
    this.logger.log(`Retencao de audio: ${audioRetentionDays()} dias (verificacao a cada 6 h)`);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  async purgeExpired(now = new Date()): Promise<number> {
    if (this.running) return 0;
    this.running = true;
    let purged = 0;
    try {
      const days = audioRetentionDays();
      const limit = new Date(now.getTime() - days * 86_400_000);
      const expired = await this.prisma.panicEvent.findMany({
        where: { createdAt: { lt: limit }, audioFilename: { not: null } },
        select: { id: true, userId: true, audioFilename: true },
        take: BATCH,
      });

      for (const ev of expired) {
        await rm(join(panicAudioDir(), basename(ev.audioFilename!)), { force: true });
        await this.prisma.panicEvent.update({
          where: { id: ev.id },
          data: { audioFilename: null, audioUrl: null },
        });
        await this.audit.create(ev.userId, {
          action: 'panic_audio_purged',
          entityType: 'PanicEvent',
          entityId: ev.id,
          metadata: { retentionDays: days },
        });
        purged += 1;
      }
      if (purged > 0) this.logger.log(`Retencao de audio: ${purged} audio(s) expurgado(s)`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Falha no expurgo de audio: ${msg}`);
    } finally {
      this.running = false;
    }
    return purged;
  }
}
