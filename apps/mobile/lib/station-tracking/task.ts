import type * as Location from 'expo-location';
import * as ExpoLocation from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { SEND_INTERVAL_MS, STATION_TRACKING_TASK } from './constants';
import { sendStationPosition } from './send-position';
import { getTrackingState, setTrackingState } from './state';

function pickLatestLocation(locations: Location.LocationObject[]): Location.LocationObject | null {
  if (!locations.length) return null;
  return locations[locations.length - 1] ?? null;
}

async function handleLocations(locations: Location.LocationObject[]): Promise<void> {
  const state = await getTrackingState();
  if (!state.active) return;

  const latest = pickLatestLocation(locations);
  if (!latest) return;

  if (state.lastSentAt) {
    const elapsed = Date.now() - new Date(state.lastSentAt).getTime();
    if (elapsed < SEND_INTERVAL_MS - 2_000) return;
  }

  try {
    await sendStationPosition({
      latitude: latest.coords.latitude,
      longitude: latest.coords.longitude,
      accuracyM: latest.coords.accuracy ?? undefined,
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
    await setTrackingState({
      lastError: error.message ?? 'Erro no rastreio em segundo plano',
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

  const running = await isStationTrackingRunning();
  if (running) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
  }

  await setTrackingState({
    active: true,
    stationName,
    startedAt: new Date().toISOString(),
    lastError: null,
  });

  await ExpoLocation.startLocationUpdatesAsync(STATION_TRACKING_TASK, {
    accuracy: ExpoLocation.Accuracy.High,
    timeInterval: SEND_INTERVAL_MS,
    distanceInterval: 0,
    showsBackgroundLocationIndicator: true,
    pausesUpdatesAutomatically: false,
    foregroundService: {
      notificationTitle: 'VitaGuard — Rastreador',
      notificationBody: `Enviando GPS: ${stationName}`,
      notificationColor: '#005BBB',
      killServiceOnDestroy: false,
    },
  });
}

export async function stopStationTracking(): Promise<void> {
  if (await isStationTrackingRunning()) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
  }
  await setTrackingState({ active: false, lastError: null });
}

/** Reconcilia estado persistido com o servico nativo (boot / kill do app). */
export async function reconcileStationTracking(): Promise<boolean> {
  const state = await getTrackingState();
  const running = await isStationTrackingRunning();

  if (state.active && !running && state.stationName) {
    try {
      await startStationTracking(state.stationName);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao restaurar rastreio';
      await setTrackingState({ active: false, lastError: message });
      return false;
    }
  }

  if (!state.active && running) {
    await ExpoLocation.stopLocationUpdatesAsync(STATION_TRACKING_TASK);
  }

  return state.active && (await isStationTrackingRunning());
}

export async function sendImmediateStationPosition(): Promise<void> {
  await ensureLocationPermissions();
  const position = await ExpoLocation.getCurrentPositionAsync({
    accuracy: ExpoLocation.Accuracy.High,
  });
  await sendStationPosition({
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracyM: position.coords.accuracy ?? undefined,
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
