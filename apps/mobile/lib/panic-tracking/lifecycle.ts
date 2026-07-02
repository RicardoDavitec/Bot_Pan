import { AppState, type AppStateStatus } from 'react-native';
import { PANIC_ACTIVE_EVENT_ID_KEY, PANIC_ACTIVE_KEY } from './constants';
import { drainPanicSubEventQueue } from './send-sub-event';
import { getPanicTrackingState, setPanicTrackingState } from './state';
import { isPanicSubEventTrackingRunning, reconcilePanicSubEventTracking } from './task';
import AsyncStorage from '@react-native-async-storage/async-storage';

async function handleAppStateChange(state: AppStateStatus): Promise<void> {
  if (state !== 'active') return;

  const [active, eventId] = await Promise.all([
    AsyncStorage.getItem(PANIC_ACTIVE_KEY),
    AsyncStorage.getItem(PANIC_ACTIVE_EVENT_ID_KEY),
  ]);

  if (active === '1' && eventId) {
    await setPanicTrackingState({ active: true, eventId });
    await reconcilePanicSubEventTracking();
    await drainPanicSubEventQueue(eventId);
    return;
  }

  const trackingState = await getPanicTrackingState();
  if (trackingState.active) {
    const running = await isPanicSubEventTrackingRunning();
    if (running) {
      await reconcilePanicSubEventTracking();
    }
  }
}

if (typeof AppState?.addEventListener === 'function') {
  AppState.addEventListener('change', (state) => {
    void handleAppStateChange(state);
  });
}
