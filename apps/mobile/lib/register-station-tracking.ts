/**
 * Registra a task de rastreio GPS o mais cedo possivel (headless / background).
 */
import '@/lib/station-tracking/task';
import '@/lib/station-tracker-lifecycle';

import { acquireStationTrackingWakeLock, syncTrackerBubble } from '@/lib/station-tracker-bubble';
import { getTrackingState } from '@/lib/station-tracking/state';
import { isStationTrackingRunning } from '@/lib/station-tracking/task';
import { getStoredToken } from '@/lib/storage';

void getStoredToken()
  .then(async (token) => {
    if (!token) return;
    const state = await getTrackingState();
    if (!state.active) return;
    const running = await isStationTrackingRunning();
    if (!running) return;
    await acquireStationTrackingWakeLock();
    await syncTrackerBubble(true);
  })
  .catch(() => undefined);
