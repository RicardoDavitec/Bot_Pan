import { TtlCache } from '../common/ttl-cache';
import { redisCommand } from './snap-redis';

export type CachedSnap = { lat: number; lng: number };

export interface SnapCacheStore {
  get(key: string): Promise<CachedSnap | undefined>;
  set(key: string, value: CachedSnap): Promise<void>;
  ping(): Promise<boolean>;
}

const TTL_MS = 300_000;

export class MemorySnapCache implements SnapCacheStore {
  private readonly ttl = new TtlCache<CachedSnap>(TTL_MS);

  async get(key: string): Promise<CachedSnap | undefined> {
    return this.ttl.get(key);
  }

  async set(key: string, value: CachedSnap): Promise<void> {
    this.ttl.set(key, value);
  }

  async ping(): Promise<boolean> {
    return true;
  }
}

export class RedisSnapCache implements SnapCacheStore {
  constructor(
    private readonly url: string,
    private readonly ttlSec = 300,
  ) {}

  async get(key: string): Promise<CachedSnap | undefined> {
    const raw = await redisCommand(this.url, ['GET', key], 200);
    if (!raw) return undefined;
    try {
      const parsed = JSON.parse(raw) as { snapped_lat?: number; snapped_lon?: number };
      if (typeof parsed.snapped_lat === 'number' && typeof parsed.snapped_lon === 'number') {
        return { lat: parsed.snapped_lat, lng: parsed.snapped_lon };
      }
    } catch {
      return undefined;
    }
    return undefined;
  }

  async set(key: string, value: CachedSnap): Promise<void> {
    const payload = JSON.stringify({
      snapped_lat: value.lat,
      snapped_lon: value.lng,
      source: 'osrm',
      ts: Date.now(),
    });
    await redisCommand(this.url, ['SET', key, payload, 'EX', String(this.ttlSec)], 200);
  }

  async ping(): Promise<boolean> {
    const pong = await redisCommand(this.url, ['PING'], 200);
    return pong === 'PONG' || pong === 'OK';
  }
}
