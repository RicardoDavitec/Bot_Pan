import type * as Location from 'expo-location';
import * as ExpoLocation from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { AppState } from 'react-native';
import { STATION_TRACKING_TASK } from './constants';
import { sendStationPosition, warmStationTrackingTransport } from './send-position';
import { getTrackingState, setTrackingState } from './state';
import {
  fetchGpsTrackingConfig,
  getSendIntervalMs,
  shouldAcceptGpsSample,
} from './tracking-config';
import { syncTrackerBubble, acquireStationTrackingWakeLock, releaseStationTrackingWakeLock } from '@/lib/station-tracker-bubble';

/** Android 12+: FGS de localizacao so pode ser iniciado com app em primeiro plano. */
export const STATION_TRACKING_RESTART_HINT =
  'Rastreio interrompido pelo Android. Abra o VitaGuard em primeiro plano para retomar.';

function isAppForeground(): boolean {
  return AppState.currentState === 'active';
}

function isForegroundServiceBackgroundBlock(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  return (
    lower.includes('foreground service cannot be started') ||
    lower.includes("couldn't start the foreground service") ||
    lower.includes('application is in the background') ||
    lower.includes('startlocationupdatesasync')
  );
}

function pickLatestLocation(locations: Location.LocationObject[]): Location.LocationObject | null {
  if (!locations.length) return null;
  return locations[locations.length - 1] ?? null;
}

async function handleLocations(locations: Location.LocationObject[]): Promise<void> {
  const state = await getTrackingState();
  if (!state.active) return;

  const latest = pickLatestLocation(locations);
  if (!latest) return;

  const config = await fetchGpsTrackingConfig();
  const sendIntervalMs = getSendIntervalMs(config);

  if (state.lastSentAt) {
    const elapsed = Date.now() - new Date(state.lastSentAt).getTime();
    if (elapsed < sendIntervalMs - 2_000) return;
  }

  const sample = {
    latitude: latest.coords.latitude,
    longitude: latest.coords.longitude,
    accuracyM: latest.coords.accuracy ?? undefined,
  };
  const gate = shouldAcceptGpsSample(config, sample, state.lastCoords ?? null);
  if (!gate.accept) {
    console.warn('[StationTracking] Amostra rejeitada:', gate.reason);
    await setTrackingState({
      lastRejectReason: gate.reason ?? 'Amostra GPS rejeitada',
      lastRejectAt: new Date().toISOString(),
    });
    return;
  }

  try {
    await sendStationPosition({
      latitude: sample.latitude,
      longitude: sample.longitude,
      accuracyM: sample.accuracyM,
      capturedAt: new Date(latest.timestamp).toISOString(),
    });

    await setTrackingState({
      lastSentAt: new Date().toISOString(),
      lastCoords: {
        lat: latest.coords.latitude,
        lng: latest.coords.longitude,
        accuracy: latest.coords.accuracy,
      },
      lastError: null,
      lastRejectReason: null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao enviar posicao';
    console.error('[StationTracking]', message);
    await setTrackingState({ lastError: message });
  }
}

TaskManager.defineTask(STATION_TRACKING_TASK, async ({ data, error }) => {
  if (error) {
    console.error('[StationTracking] Erro na task:', error);
    const raw = error.message ?? 'Erro no rastreio em segundo plano';
    await setTrackingState({
      lastError: isForegroundServiceBackgroundBlock(error) ? STATION_TRACKING_RESTART_HINT : raw,
    });
    return;
  }

  const locations = (data as { locations?: Location.LocationObject[] } | undefined)?.locations;
  if (!locations?.length) return;

  await handleLocations(locations);
});

async function ensureLocationPermissions(): Promise<void> {
  const foreground = await ExpoLocation.requestForegroundPermissionsAsync();
  if (foreground.status !== 'granted') {
    throw new Error('Permissao de localizacao negada.');
  }

  const background = await ExpoLocation.requestBackgroundPermissionsAsync();
  if (background.status !== 'granted') {
    throw new Error(
      'Permissao de localizacao em segundo plano negada. Necessaria para rastreio continuo.',
    );
  }
}

export async function isStationTrackingRunning(): Promise<boolean> {
  try {
    return await ExpoLocation.hasStartedLocationUpdatesAsync(STATION_TRACKING_TASK);
  } catch {
    return false;
  }
}

export async function startStationTracking(stationName: string): Promise<void> {
  await ensureLocationPermissions();
  await warmStationTrackingTransport();

  const config = await fetchGpsTrackingConfig(true);
  if (!config.gpsBackgroundTrackingEnabled) {
    throw new Error('Rastreio em segundo plano desabilitado pelo administrador.');
  }

  const sendIntervalMs = getSendIntervalMs(config);

  const running = await isStationTrackingRunning();
  if (running) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
  }

  if (!isAppForeground()) {
    throw new Error(STATION_TRACKING_RESTART_HINT);
  }

  await setTrackingState({
    active: true,
    stationName,
    startedAt: new Date().toISOString(),
    lastError: null,
  });

  try {
    await ExpoLocation.startLocationUpdatesAsync(STATION_TRACKING_TASK, {
    accuracy: ExpoLocation.Accuracy.BestForNavigation,
    timeInterval: sendIntervalMs,
    distanceInterval: config.gpsMinDistanceMeters > 0 ? config.gpsMinDistanceMeters : 0,
    deferredUpdatesInterval: 0,
    deferredUpdatesDistance: 0,
    showsBackgroundLocationIndicator: true,
    pausesUpdatesAutomatically: false,
    foregroundService: {
      notificationTitle: 'VitaGuard — Rastreador',
      notificationBody: `Enviando GPS: ${stationName}`,
      notificationColor: '#005BBB',
      killServiceOnDestroy: false,
    },
    });
  } catch (error) {
    if (isForegroundServiceBackgroundBlock(error)) {
      throw new Error(STATION_TRACKING_RESTART_HINT);
    }
    await setTrackingState({ active: false });
    throw error;
  }

  await acquireStationTrackingWakeLock();
  await syncTrackerBubble(true);
}

export async function stopStationTracking(): Promise<void> {
  if (await isStationTrackingRunning()) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
  }
  await setTrackingState({ active: false, lastError: null });
  await releaseStationTrackingWakeLock();
  await syncTrackerBubble(false);
}

/** Reconcilia estado persistido com o servico nativo (boot / kill do app). */
export async function reconcileStationTracking(): Promise<boolean> {
  const state = await getTrackingState();
  const running = await isStationTrackingRunning();

  if (state.active && !running && state.stationName) {
    if (!isAppForeground()) {
      await setTrackingState({ lastError: STATION_TRACKING_RESTART_HINT });
      return false;
    }
    try {
      await startStationTracking(state.stationName);
      await setTrackingState({ lastError: null });
      return true;
    } catch (error) {
      if (isForegroundServiceBackgroundBlock(error)) {
        await setTrackingState({ lastError: STATION_TRACKING_RESTART_HINT });
        return false;
      }
      const message = error instanceof Error ? error.message : 'Falha ao restaurar rastreio';
      await setTrackingState({ active: false, lastError: message });
      return false;
    }
  }

  if (!state.active && running) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
    await releaseStationTrackingWakeLock();
    await syncTrackerBubble(false);
  }

  return state.active && (await isStationTrackingRunning());
}

export async function sendImmediateStationPosition(): Promise<void> {
  await ensureLocationPermissions();
  const config = await fetchGpsTrackingConfig();
  const position = await ExpoLocation.getCurrentPositionAsync({
    accuracy: ExpoLocation.Accuracy.High,
  });
  const sample = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracyM: position.coords.accuracy ?? undefined,
  };
  const state = await getTrackingState();
  const gate = shouldAcceptGpsSample(config, sample, state.lastCoords ?? null);
  if (!gate.accept) {
    throw new Error(gate.reason ?? 'Amostra GPS rejeitada pela configuracao');
  }
  await sendStationPosition({
    latitude: sample.latitude,
    longitude: sample.longitude,
    accuracyM: sample.accuracyM,
    capturedAt: new Date(position.timestamp).toISOString(),
  });
  await setTrackingState({
    lastSentAt: new Date().toISOString(),
    lastCoords: {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
    },
    lastError: null,
  });
}

export { getTrackingState, STATION_TRACKING_TASK };
