/**
 * Registra a task de rastreio GPS o mais cedo possivel (headless / background).
 */
import '@/lib/station-tracking/task';

import { getTrackingState } from '@/lib/station-tracking/state';
import { reconcileStationTracking } from '@/lib/station-tracking/task';
import { getStoredToken } from '@/lib/storage';

void getStoredToken()
  .then(async (token) => {
    if (!token) return;
    const state = await getTrackingState();
    if (!state.active) return;
    return reconcileStationTracking();
  })
  .catch(() => undefined);
