import { AppState, type AppStateStatus } from 'react-native';
import { restoreTrackerBubble, syncTrackerBubble } from '@/lib/station-tracker-bubble';
import { getFloatingBubbleEnabled } from '@/lib/station-tracker-settings';
import {
  getTrackingState,
  isStationTrackingRunning,
  reconcileStationTracking,
} from '@/lib/station-tracking/task';
import { getStoredToken } from '@/lib/storage';

async function handleAppStateChange(state: AppStateStatus): Promise<void> {
  if (state !== 'active') return;

  const token = await getStoredToken();
  if (!token) return;

  const trackingState = await getTrackingState();
  if (trackingState.active) {
    await reconcileStationTracking();
  }

  const running = await isStationTrackingRunning();
  const trackingActive = trackingState.active && running;

  if (trackingActive && (await getFloatingBubbleEnabled())) {
    await restoreTrackerBubble();
    await syncTrackerBubble(true);
  }
}

if (typeof AppState?.addEventListener === 'function') {
  AppState.addEventListener('change', (state) => {
    void handleAppStateChange(state);
  });
}
