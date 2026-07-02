import type * as Location from 'expo-location';
import * as ExpoLocation from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import {
  PANIC_ACTIVE_EVENT_ID_KEY,
  PANIC_ACTIVE_KEY,
  PANIC_SUB_EVENT_TASK,
  PANIC_TRACKING_RESTART_HINT,
  SUB_EVENT_LOCATION_INTERVAL_MS,
  SUB_EVENT_MAX_ACCURACY_M,
  SUB_EVENT_MIN_DISTANCE_M,
  SUB_EVENT_MIN_INTERVAL_MS,
} from './constants';
import { drainPanicSubEventQueue, sendPanicSubEvent, warmPanicTrackingTransport } from './send-sub-event';
import { getPanicTrackingState, setPanicTrackingState } from './state';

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

function distanceMeters(
  a: { lat: number; lng: number },
  b: { latitude: number; longitude: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371000;
  const dLat = toRad(b.latitude - a.lat);
  const dLon = toRad(b.longitude - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * r * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function pickLatestLocation(locations: Location.LocationObject[]): Location.LocationObject | null {
  if (!locations.length) return null;
  return locations[locations.length - 1] ?? null;
}

async function isPanicSwitchActive(): Promise<boolean> {
  try {
    const active = await AsyncStorage.getItem(PANIC_ACTIVE_KEY);
    return active === '1';
  } catch {
    return false;
  }
}

function shouldSendSubEvent(
  sample: { latitude: number; longitude: number; accuracyM?: number },
  state: Awaited<ReturnType<typeof getPanicTrackingState>>,
): { accept: boolean; reason?: string } {
  if (
    sample.accuracyM != null &&
    Number.isFinite(sample.accuracyM) &&
    sample.accuracyM > SUB_EVENT_MAX_ACCURACY_M
  ) {
    return {
      accept: false,
      reason: `Acuracia ${Math.round(sample.accuracyM)}m acima do limite`,
    };
  }

  const nowMs = Date.now();
  const lastSentMs = state.lastSentAt ? new Date(state.lastSentAt).getTime() : 0;
  const elapsedEnough = !state.lastSentAt || nowMs - lastSentMs >= SUB_EVENT_MIN_INTERVAL_MS;

  const last = state.lastCoords;
  const movedEnough = last
    ? distanceMeters(last, sample) >= SUB_EVENT_MIN_DISTANCE_M
    : true;

  if (!elapsedEnough && !movedEnough) {
    return { accept: false, reason: 'Aguardando intervalo ou deslocamento minimo' };
  }

  return { accept: true };
}

async function handleLocations(locations: Location.LocationObject[]): Promise<void> {
  const state = await getPanicTrackingState();
  if (!state.active || !state.eventId) return;

  const switchOn = await isPanicSwitchActive();
  if (!switchOn) return;

  const latest = pickLatestLocation(locations);
  if (!latest) return;

  const sample = {
    latitude: latest.coords.latitude,
    longitude: latest.coords.longitude,
    accuracyM: latest.coords.accuracy ?? undefined,
  };

  const gate = shouldSendSubEvent(sample, state);
  if (!gate.accept) {
    if (gate.reason && !gate.reason.includes('Aguardando')) {
      console.warn('[PanicTracking] Amostra rejeitada:', gate.reason);
      await setPanicTrackingState({
        lastRejectReason: gate.reason,
        lastRejectAt: new Date().toISOString(),
      });
    }
    return;
  }

  const payload = {
    latitude: sample.latitude,
    longitude: sample.longitude,
    accuracyM: sample.accuracyM ?? 0,
    capturedAt: new Date(latest.timestamp).toISOString(),
  };

  try {
    await drainPanicSubEventQueue(state.eventId);
    await sendPanicSubEvent(state.eventId, payload);

    await setPanicTrackingState({
      lastSentAt: new Date().toISOString(),
      lastCoords: {
        lat: sample.latitude,
        lng: sample.longitude,
        accuracy: latest.coords.accuracy,
      },
      lastError: null,
      lastRejectReason: null,
      subEventsSent: (state.subEventsSent ?? 0) + 1,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao enviar sub-evento';
    console.error('[PanicTracking]', message);
    await setPanicTrackingState({ lastError: message });
  }
}

TaskManager.defineTask(PANIC_SUB_EVENT_TASK, async ({ data, error }) => {
  if (error) {
    console.error('[PanicTracking] Erro na task:', error);
    const raw = error.message ?? 'Erro no rastreio do alerta';
    await setPanicTrackingState({
      lastError: isForegroundServiceBackgroundBlock(error) ? PANIC_TRACKING_RESTART_HINT : raw,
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
      'Permissao de localizacao em segundo plano negada. Necessaria para rastrear alerta ativo.',
    );
  }
}

export async function isPanicSubEventTrackingRunning(): Promise<boolean> {
  try {
    return await ExpoLocation.hasStartedLocationUpdatesAsync(PANIC_SUB_EVENT_TASK);
  } catch {
    return false;
  }
}

export async function startPanicSubEventTracking(
  eventId: string,
  initialCoords?: { latitude: number; longitude: number },
): Promise<void> {
  await ensureLocationPermissions();
  await warmPanicTrackingTransport(eventId);

  const running = await isPanicSubEventTrackingRunning();
  if (running) {
    await ExpoLocation.stopLocationUpdatesAsync(PANIC_SUB_EVENT_TASK);
  }

  if (!isAppForeground()) {
    throw new Error(PANIC_TRACKING_RESTART_HINT);
  }

  await setPanicTrackingState({
    active: true,
    eventId,
    startedAt: new Date().toISOString(),
    lastError: null,
    lastCoords: initialCoords
      ? { lat: initialCoords.latitude, lng: initialCoords.longitude }
      : undefined,
    lastSentAt: new Date().toISOString(),
    subEventsSent: 0,
  });

  try {
    await ExpoLocation.startLocationUpdatesAsync(PANIC_SUB_EVENT_TASK, {
      accuracy: ExpoLocation.Accuracy.High,
      timeInterval: SUB_EVENT_LOCATION_INTERVAL_MS,
      distanceInterval: SUB_EVENT_MIN_DISTANCE_M,
      deferredUpdatesInterval: 0,
      deferredUpdatesDistance: 0,
      showsBackgroundLocationIndicator: true,
      pausesUpdatesAutomatically: false,
      foregroundService: {
        notificationTitle: 'VitaGuard — Alerta ativo',
        notificationBody: 'Enviando localizacao enquanto o alerta estiver ligado.',
        notificationColor: '#DC2626',
        killServiceOnDestroy: false,
      },
    });
  } catch (error) {
    if (isForegroundServiceBackgroundBlock(error)) {
      throw new Error(PANIC_TRACKING_RESTART_HINT);
    }
    await setPanicTrackingState({ active: false });
    throw error;
  }
}

export async function stopPanicSubEventTracking(): Promise<void> {
  if (await isPanicSubEventTrackingRunning()) {
    await ExpoLocation.stopLocationUpdatesAsync(PANIC_SUB_EVENT_TASK);
  }
  await setPanicTrackingState({ active: false, lastError: null });
}

export async function reconcilePanicSubEventTracking(): Promise<boolean> {
  const [state, switchOn, storedEventId] = await Promise.all([
    getPanicTrackingState(),
    isPanicSwitchActive(),
    AsyncStorage.getItem(PANIC_ACTIVE_EVENT_ID_KEY),
  ]);
  const eventId = state.eventId ?? storedEventId ?? undefined;
  const running = await isPanicSubEventTrackingRunning();

  if (switchOn && eventId && !running) {
    if (!isAppForeground()) {
      await setPanicTrackingState({ active: true, eventId, lastError: PANIC_TRACKING_RESTART_HINT });
      return false;
    }
    try {
      await startPanicSubEventTracking(eventId);
      await setPanicTrackingState({ lastError: null });
      return true;
    } catch (error) {
      if (isForegroundServiceBackgroundBlock(error)) {
        await setPanicTrackingState({ active: true, eventId, lastError: PANIC_TRACKING_RESTART_HINT });
        return false;
      }
      const message = error instanceof Error ? error.message : 'Falha ao restaurar rastreio do alerta';
      await setPanicTrackingState({ active: true, eventId, lastError: message });
      return false;
    }
  }

  if ((!switchOn || !eventId) && running) {
    await ExpoLocation.stopLocationUpdatesAsync(PANIC_SUB_EVENT_TASK);
  }

  return switchOn && !!eventId && (await isPanicSubEventTrackingRunning());
}

export { getPanicTrackingState, PANIC_SUB_EVENT_TASK };
