import { Injectable, Logger } from '@nestjs/common';

const RAW_WINDOW_MS = 5 * 60_000;
const RAW_THRESHOLD = 10;
const CIRCUIT_OPEN_ALERT_MS = 120_000;

/** Alertas de plantão — log JSON + webhook opcional. Sem Grafana. Sem PII. */
@Injectable()
export class PlantaoAlertService {
  private readonly logger = new Logger(PlantaoAlertService.name);
  private rawTs: number[] = [];
  private lastRawAlert = 0;
  private lastCircuitAlert = 0;
  private lastOsrmAlert = 0;
  private lastRedisAlert = 0;

  noteRawGps(now = Date.now()): void {
    this.rawTs.push(now);
    this.rawTs = this.rawTs.filter((t) => now - t < RAW_WINDOW_MS);
    if (this.rawTs.length > RAW_THRESHOLD && now - this.lastRawAlert >= RAW_WINDOW_MS) {
      this.lastRawAlert = now;
      this.emit('raw_gps_rate', { count: this.rawTs.length, windowMin: 5 });
    }
  }

  noteCircuitOpen(openMs: number, now = Date.now()): void {
    if (openMs > CIRCUIT_OPEN_ALERT_MS && now - this.lastCircuitAlert >= CIRCUIT_OPEN_ALERT_MS) {
      this.lastCircuitAlert = now;
      this.emit('circuit_open', { openMs });
    }
  }

  noteOsrmDown(now = Date.now()): void {
    if (now - this.lastOsrmAlert >= 60_000) {
      this.lastOsrmAlert = now;
      this.emit('osrm_down', {});
    }
  }

  noteRedisDown(now = Date.now()): void {
    if (now - this.lastRedisAlert >= 60_000) {
      this.lastRedisAlert = now;
      this.emit('redis_down', {});
    }
  }

  private emit(kind: string, extra: Record<string, unknown>): void {
    const payload = { msg: 'snap_alert', kind, ...extra };
    this.logger.warn(JSON.stringify(payload));
    const url = process.env.SNAP_ALERT_WEBHOOK_URL?.trim();
    if (!url) return;
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...payload, ts: Date.now() }),
    }).catch(() => undefined);
  }
}
