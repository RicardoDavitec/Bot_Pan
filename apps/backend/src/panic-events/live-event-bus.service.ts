import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Observable, Subject } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

export type LiveBusMessage = { seq: number | null; data: Record<string, unknown> };

type OutboxRow = { id: bigint; origin: string; payload: Record<string, unknown> };

/**
 * S2.P7 (SUG-009): barramento SSE entre replicas via outbox no PostgreSQL.
 * `id` (bigserial) e o Last-Event-ID global: o painel reconectado em qualquer replica recupera o
 * que perdeu dentro da retencao. Publicacao local e imediata; outras replicas leem por polling.
 */
@Injectable()
export class LiveEventBusService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(LiveEventBusService.name);
  private readonly origin = randomUUID();
  private readonly local$ = new Subject<LiveBusMessage>();
  /** Ids ja emitidos nesta replica (inclusive os proprios), para o polling nao duplicar. */
  private readonly seen = new Map<string, number>();
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private purgeTimer: ReturnType<typeof setInterval> | null = null;
  private polling = false;

  constructor(private readonly prisma: PrismaService) {}

  private get retentionS(): number {
    const raw = Number(process.env.LIVE_BUS_RETENTION_S);
    return Number.isFinite(raw) && raw >= 60 ? raw : 600;
  }

  onModuleInit() {
    if (process.env.NODE_ENV === 'test') return;
    const pollMs = Math.max(250, Number(process.env.LIVE_BUS_POLL_MS ?? 1000) || 1000);
    this.pollTimer = setInterval(() => void this.poll(), pollMs);
    this.purgeTimer = setInterval(() => void this.purge(), 60_000);
  }

  onModuleDestroy() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.purgeTimer) clearInterval(this.purgeTimer);
  }

  /** Nunca lanca: sem outbox o evento ainda sai nesta replica (degrada, nao perde). */
  async publish(data: Record<string, unknown>): Promise<void> {
    let seq: number | null = null;
    try {
      const rows = await this.prisma.$queryRaw<{ id: bigint }[]>`
        INSERT INTO "live_event_outbox" ("origin", "payload")
        VALUES (${this.origin}, ${JSON.stringify(data)}::jsonb)
        RETURNING "id"`;
      seq = rows[0] ? Number(rows[0].id) : null;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`publish: outbox indisponivel, so replica local: ${msg}`);
    }
    if (seq != null) this.seen.set(String(seq), Date.now());
    this.local$.next({ seq, data });
  }

  /** Replay de `lastEventId` em diante, depois ao vivo; o buffer cobre a janela da consulta. */
  stream(lastEventId: number): Observable<LiveBusMessage> {
    return new Observable<LiveBusMessage>((subscriber) => {
      const buffer: LiveBusMessage[] = [];
      let live = false;
      let maxSeq = lastEventId;
      const sub = this.local$.subscribe((msg) => (live ? subscriber.next(msg) : buffer.push(msg)));

      const flush = () => {
        for (const msg of buffer) {
          if (msg.seq == null || msg.seq > maxSeq) subscriber.next(msg);
        }
        buffer.length = 0;
        live = true;
      };

      if (lastEventId > 0) {
        this.replaySince(lastEventId)
          .then((rows) => {
            for (const msg of rows) {
              subscriber.next(msg);
              if (msg.seq != null) maxSeq = Math.max(maxSeq, msg.seq);
            }
            flush();
          })
          .catch(() => flush());
      } else {
        flush();
      }

      return () => sub.unsubscribe();
    });
  }

  async replaySince(lastEventId: number): Promise<LiveBusMessage[]> {
    const rows = await this.prisma.$queryRaw<OutboxRow[]>`
      SELECT "id", "origin", "payload" FROM "live_event_outbox"
      WHERE "id" > ${BigInt(Math.floor(lastEventId))}
        AND "created_at" > now() - (${this.retentionS} * interval '1 second')
      ORDER BY "id" LIMIT 500`;
    return rows.map((r) => ({ seq: Number(r.id), data: r.payload }));
  }

  /** Janela por tempo (nao por id): insercoes concorrentes podem confirmar fora de ordem. */
  async poll(): Promise<void> {
    if (this.polling) return;
    this.polling = true;
    try {
      const rows = await this.prisma.$queryRaw<OutboxRow[]>`
        SELECT "id", "origin", "payload" FROM "live_event_outbox"
        WHERE "created_at" > now() - interval '30 seconds'
        ORDER BY "id" LIMIT 500`;
      for (const row of rows) {
        const key = String(row.id);
        if (this.seen.has(key)) continue;
        this.seen.set(key, Date.now());
        if (row.origin !== this.origin) this.local$.next({ seq: Number(row.id), data: row.payload });
      }
      const cutoff = Date.now() - 60_000;
      for (const [key, at] of this.seen) if (at < cutoff) this.seen.delete(key);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(`poll: ${msg}`);
    } finally {
      this.polling = false;
    }
  }

  private async purge(): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        DELETE FROM "live_event_outbox" WHERE "created_at" < now() - (${this.retentionS} * interval '1 second')`;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(`purge: ${msg}`);
    }
  }
}
