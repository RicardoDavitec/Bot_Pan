import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

export type StationMapStreamPayload = {
  id: string;
  name: string;
  kind: string;
  service: string;
  latitude: number;
  longitude: number;
  accuracyM?: number | null;
  lastPositionAt: string;
  positionTrail?: Array<{
    latitude: number;
    longitude: number;
    capturedAt: string;
    snapSource?: string;
  }>;
  path?: Array<{ latitude: number; longitude: number }>;
  /** Segmentos apos split por gap — preferir no mapa. */
  paths?: Array<Array<{ latitude: number; longitude: number }>>;
};

@Injectable()
export class StationsStreamService {
  readonly updates$ = new Subject<StationMapStreamPayload>();

  emit(update: StationMapStreamPayload) {
    this.updates$.next(update);
  }
}
