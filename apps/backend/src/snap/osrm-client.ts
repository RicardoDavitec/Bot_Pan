export type OsrmNearestFetch = (
  url: string,
  init: { signal: AbortSignal },
) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

export type OsrmLatLng = { lat: number; lng: number };

/** OSRM nearest — ordem lng,lat. Timeout curto (RN-SNAP, sem API paga). */
export async function osrmNearest(
  baseUrl: string,
  lat: number,
  lng: number,
  timeoutMs: number,
  fetchFn: OsrmNearestFetch = fetch as OsrmNearestFetch,
): Promise<{ lat: number; lng: number } | null> {
  const base = baseUrl.replace(/\/$/, '');
  const url = `${base}/nearest/v1/driving/${lng},${lat}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      code?: string;
      waypoints?: Array<{ location?: [number, number] }>;
    };
    if (body.code !== 'Ok') return null;
    const loc = body.waypoints?.[0]?.location;
    if (!loc || loc.length < 2) return null;
    return { lng: loc[0], lat: loc[1] };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function geojsonToLatLng(coords: Array<[number, number]> | undefined): OsrmLatLng[] | null {
  if (!coords || coords.length < 2) return null;
  const path: OsrmLatLng[] = [];
  for (const pair of coords) {
    if (!pair || pair.length < 2) continue;
    const lng = Number(pair[0]);
    const lat = Number(pair[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    path.push({ lat, lng });
  }
  return path.length >= 2 ? path : null;
}

/**
 * OSRM route entre dois pontos já snapados — só na gravação (RN-SNAP-01).
 * Geometria GeoJSON para o Trajeto real seguir ruas, não a corda entre pings.
 */
export async function osrmRoute(
  baseUrl: string,
  from: OsrmLatLng,
  to: OsrmLatLng,
  timeoutMs: number,
  fetchFn: OsrmNearestFetch = fetch as OsrmNearestFetch,
): Promise<OsrmLatLng[] | null> {
  const base = baseUrl.replace(/\/$/, '');
  const url =
    `${base}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}` +
    '?overview=full&geometries=geojson&continue_straight=true';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      code?: string;
      routes?: Array<{ geometry?: { coordinates?: Array<[number, number]> } }>;
    };
    if (body.code !== 'Ok') return null;
    const coords = body.routes?.[0]?.geometry?.coordinates;
    return geojsonToLatLng(coords);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type OsrmMatchResult = {
  snapped: Array<OsrmLatLng | null>;
  geometry: OsrmLatLng[];
};

/** OSRM match — sequência de GPS cru. Só na gravação (RN-SNAP-01/02). */
export async function osrmMatch(
  baseUrl: string,
  points: OsrmLatLng[],
  timeoutMs: number,
  opts: { radiusesM?: number[] } = {},
  fetchFn: OsrmNearestFetch = fetch as OsrmNearestFetch,
): Promise<OsrmMatchResult | null> {
  if (points.length < 2) return null;
  const base = baseUrl.replace(/\/$/, '');
  const coords = points.map((p) => `${p.lng},${p.lat}`).join(';');
  const radiuses = (opts.radiusesM ?? points.map(() => 40)).map((r) => Math.round(r)).join(';');
  const url =
    `${base}/match/v1/driving/${coords}` +
    `?geometries=geojson&overview=full&gaps=ignore&tidy=true&radiuses=${radiuses}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      code?: string;
      matchings?: Array<{ geometry?: { coordinates?: Array<[number, number]> } }>;
      tracepoints?: Array<{ location?: [number, number] } | null>;
    };
    if (body.code !== 'Ok') return null;
    const geometry = geojsonToLatLng(body.matchings?.[0]?.geometry?.coordinates);
    if (!geometry) return null;
    const snapped = (body.tracepoints ?? []).map((tp) => {
      const loc = tp?.location;
      if (!loc || loc.length < 2) return null;
      const lng = Number(loc[0]);
      const lat = Number(loc[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return { lat, lng };
    });
    while (snapped.length < points.length) snapped.push(null);
    return { snapped: snapped.slice(0, points.length), geometry };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
