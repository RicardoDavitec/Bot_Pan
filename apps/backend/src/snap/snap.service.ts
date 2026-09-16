import { Injectable, Logger } from '@nestjs/common';
import { distanceMeters, isWithinServiceRadius } from '../common/geo/franca-scope';
import { osrmMatch, osrmNearest, osrmRoute, type OsrmLatLng } from './osrm-client';
import { OsrmCircuit } from './osrm-circuit';
import { PlantaoAlertService } from './plantao-alert.service';
import { downsampleRoadPath, isExcessiveDetour, sliceGeometryBetween } from './road-path';
import { MemorySnapCache, RedisSnapCache, type SnapCacheStore } from './snap-cache';
import {
  readSnapBackend,
  readSnapCacheMode,
  snapCacheKey,
  type SnapHealth,
  type SnapResult,
} from './snap.types';

const RAW_WINDOW = 8;
const MIN_SEGMENT_M = 12;
const MAX_SEGMENT_M = 15_000;
const MAX_GAP_MS = 10 * 60 * 1000;

@Injectable()
export class SnapService {
  private readonly logger = new Logger(SnapService.name);
  private readonly cache: SnapCacheStore;
  private readonly cacheMode = readSnapCacheMode();
  private readonly circuit = new OsrmCircuit();
  private lastOsrm: 'up' | 'down' | 'skipped' = 'skipped';
  /** GPS cru recente por unidade — match coerente (não persiste; um processo Nest). */
  private readonly rawWindow = new Map<string, OsrmLatLng[]>();

  constructor(private readonly alerts: PlantaoAlertService) {
    this.cache =
      this.cacheMode === 'redis'
        ? new RedisSnapCache(process.env.REDIS_URL ?? 'redis://redis:6379')
        : new MemorySnapCache();
  }

  async resolve(lat: number, lng: number, unitId: string): Promise<SnapResult> {
    const result = await this.resolveInner(lat, lng);
    this.logSnap(result, unitId);
    return result;
  }

  /**
   * Snap + geometria de rua na gravação. Preferência: OSRM match no GPS cru recente
   * (evita volta no quarteirão). Sem match: nearest + route, descarta desvio excessivo.
   */
  async resolveWithSegment(
    current: { lat: number; lng: number; at: Date; accuracyM?: number | null },
    prev: { lat: number; lng: number; at: Date } | null,
    unitId: string,
  ): Promise<{ snap: SnapResult; segment: OsrmLatLng[] | null }> {
    this.pushRaw(unitId, current);
    const backend = readSnapBackend();
    if (backend === 'raw' || !isWithinServiceRadius(current.lat, current.lng) || !this.circuit.allow()) {
      const snap = await this.resolve(current.lat, current.lng, unitId);
      return { snap, segment: null };
    }

    const window = this.rawWindow.get(unitId) ?? [{ lat: current.lat, lng: current.lng }];
    const timeoutMs = Number.parseInt(process.env.OSRM_TIMEOUT_MS ?? '500', 10) || 500;
    const base = process.env.OSRM_BASE_URL ?? 'http://osrm:5000';
    const radius = Math.min(50, Math.max(20, current.accuracyM ?? 40));

    if (window.length >= 2) {
      const matched = await osrmMatch(
        base,
        window,
        timeoutMs,
        { radiusesM: window.map(() => radius) },
      );
      if (matched) {
        const last = lastNonNull(matched.snapped);
        const prevSnap = secondLastNonNull(matched.snapped);
        if (last) {
          this.lastOsrm = 'up';
          this.circuit.success();
          const snap: SnapResult = { latitude: last.lat, longitude: last.lng, source: 'osrm' };
          this.logSnap(snap, unitId);
          let segment: OsrmLatLng[] | null = null;
          if (prevSnap && prev) {
            const gapOk = this.segmentWindowOk(prev, current);
            const slice = sliceGeometryBetween(matched.geometry, prevSnap, last);
            if (
              gapOk &&
              slice &&
              !isExcessiveDetour(slice, prevSnap, last)
            ) {
              segment = downsampleRoadPath(slice, 80);
            }
          }
          return { snap, segment };
        }
      }
    }

    const snap = await this.resolve(current.lat, current.lng, unitId);
    const segment =
      prev && this.segmentWindowOk(prev, current)
        ? await this.roadSegment(prev, { lat: snap.latitude, lng: snap.longitude, at: current.at })
        : null;
    return { snap, segment };
  }

  private logSnap(result: SnapResult, unitId: string) {
    this.logger.log(
      JSON.stringify({
        msg: 'snap',
        source: result.source,
        lat: result.latitude,
        lng: result.longitude,
        unitId,
      }),
    );
    if (result.source === 'raw_gps') this.alerts.noteRawGps();
    this.alerts.noteCircuitOpen(this.circuit.openedForMs());
  }

  private pushRaw(unitId: string, pt: OsrmLatLng) {
    const next = [...(this.rawWindow.get(unitId) ?? []), pt].slice(-RAW_WINDOW);
    this.rawWindow.set(unitId, next);
  }

  private segmentWindowOk(
    from: { lat: number; lng: number; at?: Date },
    to: { lat: number; lng: number; at?: Date },
  ): boolean {
    const meters = distanceMeters(from.lat, from.lng, to.lat, to.lng);
    if (meters < MIN_SEGMENT_M || meters > MAX_SEGMENT_M) return false;
    if (from.at && to.at) {
      const gapMs = to.at.getTime() - from.at.getTime();
      if (gapMs < 0 || gapMs > MAX_GAP_MS) return false;
    }
    return true;
  }

  private async resolveInner(lat: number, lng: number): Promise<SnapResult> {
    const backend = readSnapBackend();
    const raw = (): SnapResult => ({ latitude: lat, longitude: lng, source: 'raw_gps' });

    if (backend === 'raw') {
      this.lastOsrm = 'skipped';
      return raw();
    }
    if (!isWithinServiceRadius(lat, lng)) {
      this.lastOsrm = 'skipped';
      return raw();
    }
    if (!this.circuit.allow()) {
      this.lastOsrm = 'down';
      return raw();
    }

    const key = snapCacheKey(lat, lng);
    const hit = await this.cache.get(key);
    if (hit) {
      this.circuit.success();
      return { latitude: hit.lat, longitude: hit.lng, source: 'cache' };
    }

    const timeoutMs = Number.parseInt(process.env.OSRM_TIMEOUT_MS ?? '500', 10) || 500;
    const base = process.env.OSRM_BASE_URL ?? 'http://osrm:5000';
    const snapped = await osrmNearest(base, lat, lng, timeoutMs);
    if (!snapped) {
      this.lastOsrm = 'down';
      this.circuit.failure();
      this.alerts.noteOsrmDown();
      return raw();
    }
    this.lastOsrm = 'up';
    this.circuit.success();
    await this.cache.set(key, snapped);
    return { latitude: snapped.lat, longitude: snapped.lng, source: 'osrm' };
  }

  /**
   * Geometria de rua entre dois pings já persistíveis. Só na gravação.
   * Falha de route não abre o circuito (nearest já mediu o OSRM).
   */
  async roadSegment(
    from: { lat: number; lng: number; at?: Date },
    to: { lat: number; lng: number; at?: Date },
  ): Promise<Array<{ lat: number; lng: number }> | null> {
    const backend = readSnapBackend();
    if (backend === 'raw') return null;
    if (!isWithinServiceRadius(from.lat, from.lng) || !isWithinServiceRadius(to.lat, to.lng)) {
      return null;
    }
    const meters = distanceMeters(from.lat, from.lng, to.lat, to.lng);
    if (meters < MIN_SEGMENT_M || meters > MAX_SEGMENT_M) return null;
    if (from.at && to.at) {
      const gapMs = to.at.getTime() - from.at.getTime();
      if (gapMs < 0 || gapMs > MAX_GAP_MS) return null;
    }
    if (!this.circuit.allow()) return null;

    const timeoutMs = Number.parseInt(process.env.OSRM_TIMEOUT_MS ?? '500', 10) || 500;
    const base = process.env.OSRM_BASE_URL ?? 'http://osrm:5000';
    const geom = await osrmRoute(base, from, to, timeoutMs);
    if (!geom || geom.length < 2) return null;
    if (isExcessiveDetour(geom, from, to)) return null;
    return downsampleRoadPath(geom, 80);
  }

  async health(): Promise<SnapHealth> {
    const backend = readSnapBackend();
    let redis: SnapHealth['redis'] = 'skipped';
    if (this.cacheMode === 'redis') {
      const ok = await this.cache.ping();
      redis = ok ? 'up' : 'down';
      if (!ok) this.alerts.noteRedisDown();
    }
    const timeoutMs = Math.min(
      Number.parseInt(process.env.OSRM_TIMEOUT_MS ?? '500', 10) || 500,
      400,
    );
    const base = process.env.OSRM_BASE_URL ?? 'http://osrm:5000';
    const probe = await osrmNearest(base, -20.5386, -47.4008, timeoutMs);
    const osrm: SnapHealth['osrm'] = probe ? 'up' : 'down';
    this.lastOsrm = osrm;
    if (osrm === 'down') this.alerts.noteOsrmDown();
    return {
      backend,
      cache: this.cacheMode,
      osrm,
      redis,
      circuit: this.circuit.snapshot(),
    };
  }
}

function lastNonNull(items: Array<OsrmLatLng | null>): OsrmLatLng | null {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    if (items[i]) return items[i];
  }
  return null;
}

function secondLastNonNull(items: Array<OsrmLatLng | null>): OsrmLatLng | null {
  let seen = 0;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    if (!items[i]) continue;
    seen += 1;
    if (seen === 2) return items[i];
  }
  return null;
}
