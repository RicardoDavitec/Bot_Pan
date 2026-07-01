import { NativeModules, Platform } from 'react-native';
import { getDisguiseMode } from '@/lib/settings';
import { checkOverlayPermission } from '@/lib/permissions';
import {
  getUserFloatingBubbleEnabled,
  type UserFloatingProfile,
} from '@/lib/user-floating-bubble-settings';

const { TrackerBubble } = NativeModules;

export type FloatingBubbleStyle = 'tracker' | 'vitaguard' | 'disguised' | 'contact';

function deepLinkForProfile(profile: UserFloatingProfile): string {
  return profile === 'contact' ? 'alert-received' : 'panic-home';
}

async function resolveStyle(profile: UserFloatingProfile): Promise<FloatingBubbleStyle> {
  if (profile === 'contact') return 'contact';
  return (await getDisguiseMode()) ? 'disguised' : 'vitaguard';
}

export async function showUserFloatingBubble(profile: UserFloatingProfile): Promise<boolean> {
  if (Platform.OS !== 'android' || !TrackerBubble?.showWithOptions) return false;
  if (!(await checkOverlayPermission())) return false;

  const style = await resolveStyle(profile);
  const deepLinkPath = deepLinkForProfile(profile);

  try {
    return await TrackerBubble.showWithOptions(style, deepLinkPath);
  } catch (error) {
    console.warn('[UserFloatingBubble] Falha ao exibir bolha:', error);
    return false;
  }
}

export async function hideUserFloatingBubble(): Promise<void> {
  if (Platform.OS !== 'android' || !TrackerBubble?.hide) return;
  try {
    await TrackerBubble.hide();
  } catch (error) {
    console.warn('[UserFloatingBubble] Falha ao ocultar bolha:', error);
  }
}

export async function restoreUserFloatingBubble(): Promise<boolean> {
  if (Platform.OS !== 'android' || !TrackerBubble?.restore) return false;
  try {
    return await TrackerBubble.restore();
  } catch {
    return false;
  }
}

export async function syncUserFloatingBubble(
  profile: UserFloatingProfile,
  active: boolean,
): Promise<void> {
  if (Platform.OS !== 'android') return;

  if (!active) {
    await hideUserFloatingBubble();
    return;
  }

  const enabled = await getUserFloatingBubbleEnabled(profile);
  if (!enabled) {
    await hideUserFloatingBubble();
    return;
  }

  await showUserFloatingBubble(profile);
}

export async function refreshUserFloatingBubbleAppearance(
  profile: UserFloatingProfile,
): Promise<void> {
  const enabled = await getUserFloatingBubbleEnabled(profile);
  if (!enabled) return;
  await showUserFloatingBubble(profile);
}

export function isUserFloatingBubbleSupported(): boolean {
  return Platform.OS === 'android' && !!TrackerBubble?.showWithOptions;
}
