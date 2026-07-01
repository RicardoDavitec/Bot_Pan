import { NativeModules, Platform } from 'react-native';
import { checkOverlayPermission } from '@/lib/permissions';
import { getFloatingBubbleEnabled } from '@/lib/station-tracker-settings';

const { TrackerBubble } = NativeModules;

export async function isTrackerBubbleVisible(): Promise<boolean> {
  if (Platform.OS !== 'android' || !TrackerBubble?.isShowing) return false;
  try {
    return await TrackerBubble.isShowing();
  } catch {
    return false;
  }
}

export async function showTrackerBubble(): Promise<boolean> {
  if (Platform.OS !== 'android' || !TrackerBubble?.show) return false;
  if (!(await checkOverlayPermission())) return false;
  try {
    return await TrackerBubble.show();
  } catch (error) {
    console.warn('[TrackerBubble] Falha ao exibir bolha:', error);
    return false;
  }
}

export async function hideTrackerBubble(): Promise<void> {
  if (Platform.OS !== 'android' || !TrackerBubble?.hide) return;
  try {
    await TrackerBubble.hide();
  } catch (error) {
    console.warn('[TrackerBubble] Falha ao ocultar bolha:', error);
  }
}

/** Bolha so aparece com rastreio ativo E toggle ligado nas configuracoes. */
export async function syncTrackerBubble(trackingActive: boolean): Promise<void> {
  if (Platform.OS !== 'android') return;

  if (!trackingActive) {
    await hideTrackerBubble();
    return;
  }

  const enabled = await getFloatingBubbleEnabled();
  if (!enabled) {
    await hideTrackerBubble();
    return;
  }

  await showTrackerBubble();
}

export function isTrackerBubbleSupported(): boolean {
  return Platform.OS === 'android' && !!TrackerBubble?.show;
}
