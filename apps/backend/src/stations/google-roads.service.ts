import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildRoadsPathParam, type GeoPoint } from './gps-tracking.util';

const ROADS_SNAP_LIMIT = 100;

type RoadsSnapResponse = {
  snappedPoints?: Array<{
    location?: { latitude?: number; longitude?: number };
  }>;
};

@Injectable()
export class GoogleRoadsService {
  private readonly logger = new Logger(GoogleRoadsService.name);

  constructor(private readonly configService: ConfigService) {}

  isConfigured(): boolean {
    return Boolean(this.resolveApiKey());
  }

  private resolveApiKey(): string | null {
    const key =
      this.configService.get<string>('GOOGLE_MAPS_API_KEY') ??
      this.configService.get<string>('VITE_GOOGLE_MAPS_API_KEY');
    return key?.trim() || null;
  }

  async snapToRoads(
    points: GeoPoint[],
    options?: { interpolate?: boolean },
  ): Promise<GeoPoint[]> {
    if (points.length === 0) return [];

    const apiKey = this.resolveApiKey();
    if (!apiKey) {
      this.logger.debug('GOOGLE_MAPS_API_KEY ausente — retornando trilha bruta');
      return points;
    }

    const interpolate = options?.interpolate ?? true;
    const batches: GeoPoint[][] = [];
    for (let index = 0; index < points.length; index += ROADS_SNAP_LIMIT) {
      batches.push(points.slice(index, index + ROADS_SNAP_LIMIT));
    }

    const snapped: GeoPoint[] = [];
    for (const batch of batches) {
      const batchResult = await this.snapBatch(batch, apiKey, interpolate);
      snapped.push(...batchResult);
    }

    return snapped.length > 0 ? snapped : points;
  }

  private async snapBatch(
    points: GeoPoint[],
    apiKey: string,
    interpolate: boolean,
  ): Promise<GeoPoint[]> {
    const url = new URL('https://roads.googleapis.com/v1/snapToRoads');
    url.searchParams.set('path', buildRoadsPathParam(points));
    url.searchParams.set('interpolate', interpolate ? 'true' : 'false');
    url.searchParams.set('key', apiKey);

    try {
      const response = await fetch(url, { method: 'GET' });
      if (!response.ok) {
        const body = await response.text().catch(() => '');
        this.logger.warn(`Snap to Roads falhou (${response.status}): ${body.slice(0, 200)}`);
        return points;
      }

      const payload = (await response.json()) as RoadsSnapResponse;
      const mapped = (payload.snappedPoints ?? [])
        .map((point) => ({
          latitude: point.location?.latitude,
          longitude: point.location?.longitude,
        }))
        .filter(
          (point): point is GeoPoint =>
            Number.isFinite(point.latitude) && Number.isFinite(point.longitude),
        );

      return mapped.length > 0 ? mapped : points;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Snap to Roads indisponivel: ${message}`);
      return points;
    }
  }
}
