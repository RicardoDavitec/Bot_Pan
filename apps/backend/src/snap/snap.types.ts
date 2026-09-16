/** Origem do ponto persistido — RN-SNAP-03/04. Sem PII. */
export type SnapSource = 'osrm' | 'cache' | 'raw_gps';

export type SnapResult = {
  latitude: number;
  longitude: number;
  source: SnapSource;
};

export type SnapHealth = {
  backend: string;
  cache: 'memory' | 'redis';
  osrm: 'up' | 'down' | 'skipped';
  redis: 'up' | 'down' | 'skipped';
  circuit: 'closed' | 'open' | 'half_open';
};

export function snapCacheKey(lat: number, lng: number, decimals = 4): string {
  return `snap:${lat.toFixed(decimals)}:${lng.toFixed(decimals)}`;
}

export function readSnapBackend(): 'raw' | 'osrm' | 'auto' {
  const v = (process.env.SNAP_BACKEND ?? 'raw').trim().toLowerCase();
  if (v === 'osrm' || v === 'auto' || v === 'raw') return v;
  return 'raw';
}

export function readSnapCacheMode(): 'memory' | 'redis' {
  return (process.env.SNAP_CACHE ?? 'memory').trim().toLowerCase() === 'redis'
    ? 'redis'
    : 'memory';
}
