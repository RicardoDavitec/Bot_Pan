import { distanceMeters } from '../common/geo/franca-scope';
import type { OsrmLatLng } from './osrm-client';

export type RoadLatLng = { latitude: number; longitude: number };

const EPS = 1e-6;

export function parseRoadPath(raw: unknown): RoadLatLng[] {
  if (!Array.isArray(raw)) return [];
  const out: RoadLatLng[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as { lat?: unknown; lng?: unknown; latitude?: unknown; longitude?: unknown };
    const lat = Number(rec.lat ?? rec.latitude);
    const lng = Number(rec.lng ?? rec.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    out.push({ latitude: lat, longitude: lng });
  }
  return out;
}

export function sameRoadPoint(a: RoadLatLng, b: RoadLatLng, eps = EPS): boolean {
  return Math.abs(a.latitude - b.latitude) < eps && Math.abs(a.longitude - b.longitude) < eps;
}

export function downsampleRoadPath(path: Array<{ lat: number; lng: number }>, max = 80) {
  if (path.length <= max) return path;
  const out = [path[0]];
  const step = (path.length - 1) / (max - 1);
  for (let i = 1; i < max - 1; i += 1) {
    out.push(path[Math.round(i * step)]);
  }
  out.push(path[path.length - 1]);
  return out;
}

export function pathLengthMeters(path: Array<{ lat: number; lng: number }>): number {
  let n = 0;
  for (let i = 1; i < path.length; i += 1) {
    n += distanceMeters(path[i - 1].lat, path[i - 1].lng, path[i].lat, path[i].lng);
  }
  return n;
}

/** Volta no quarteirão: geometria muito maior que a corda entre pings. */
export function isExcessiveDetour(
  path: Array<{ lat: number; lng: number }>,
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): boolean {
  const direct = distanceMeters(from.lat, from.lng, to.lat, to.lng);
  if (direct < 20) return false;
  const via = pathLengthMeters(path);
  return via > direct * 2.4 && via - direct > 80;
}

export function sliceGeometryBetween(
  geometry: OsrmLatLng[],
  from: OsrmLatLng,
  to: OsrmLatLng,
): OsrmLatLng[] | null {
  if (geometry.length < 2) return null;
  const i0 = nearestVertex(geometry, from);
  const i1 = nearestVertex(geometry, to);
  const a = Math.min(i0, i1);
  const b = Math.max(i0, i1);
  const slice = geometry.slice(a, b + 1);
  return slice.length >= 2 ? slice : geometry;
}

function nearestVertex(geometry: OsrmLatLng[], p: OsrmLatLng): number {
  let best = 0;
  let bestD = Number.POSITIVE_INFINITY;
  for (let i = 0; i < geometry.length; i += 1) {
    const d = distanceMeters(geometry[i].lat, geometry[i].lng, p.lat, p.lng);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

/** Junta geometrias OSRM de cada ping (gravação) para o overlay — sem chamar OSRM no GET. */
export function flattenTrackPath(
  rows: Array<{ latitude: number; longitude: number; roadPath?: unknown }>,
): RoadLatLng[] {
  const out: RoadLatLng[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const seg = parseRoadPath(row.roadPath);
    if (seg.length >= 2) {
      for (const p of seg) {
        if (out.length && sameRoadPoint(out[out.length - 1], p)) continue;
        out.push(p);
      }
      continue;
    }
    const nextHasStreet = i + 1 < rows.length && parseRoadPath(rows[i + 1].roadPath).length >= 2;
    if (nextHasStreet) continue;
    const p = { latitude: row.latitude, longitude: row.longitude };
    if (!out.length || !sameRoadPoint(out[out.length - 1], p)) out.push(p);
  }
  return out;
}

/** Parte a serie cronologica quando o intervalo entre pings excede o gap (evita cordas entre missões). */
export function splitRowsByGap<T extends { capturedAt: Date }>(rows: T[], gapMs: number): T[][] {
  if (rows.length === 0) return [];
  const segments: T[][] = [];
  let current: T[] = [rows[0]];
  for (let i = 1; i < rows.length; i += 1) {
    const prev = rows[i - 1];
    const next = rows[i];
    const delta = next.capturedAt.getTime() - prev.capturedAt.getTime();
    if (Number.isFinite(gapMs) && gapMs > 0 && delta > gapMs) {
      segments.push(current);
      current = [next];
      continue;
    }
    current.push(next);
  }
  segments.push(current);
  return segments;
}

export function overlayTrackFromRows<T extends {
  latitude: number;
  longitude: number;
  capturedAt: Date;
  roadPath?: unknown;
}>(
  rows: T[],
  options?: { gapMs?: number },
): { points: Array<Omit<T, 'roadPath'>>; path: RoadLatLng[]; paths: RoadLatLng[][] } {
  const gapMs = options?.gapMs;
  const segments =
    gapMs != null && gapMs > 0 ? splitRowsByGap(rows, gapMs) : rows.length ? [rows] : [];
  const paths = segments
    .map((segment) => flattenTrackPath(segment))
    .filter((path) => path.length >= 2);
  const path = paths[0] ?? [];
  const points = rows.map(({ roadPath: _ignored, ...rest }) => rest as Omit<T, 'roadPath'>);
  return { points, path, paths };
}

