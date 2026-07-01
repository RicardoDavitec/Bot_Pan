import { AppState, type AppStateStatus } from 'react-native';
import { auth, type User } from '@/lib/api';
import { isContactOnlyUser } from '@/lib/alert-poll-policy';
import { getStoredToken, getStoredUser } from '@/lib/storage';
import { isStationTrackerUser } from '@/lib/user-profile';
import {
  getUserFloatingBubbleEnabled,
  type UserFloatingProfile,
} from '@/lib/user-floating-bubble-settings';
import {
  refreshUserFloatingBubbleAppearance,
  restoreUserFloatingBubble,
  syncUserFloatingBubble,
} from '@/lib/user-floating-bubble';
import { subscribeDisguiseMode } from '@/lib/settings';

async function resolveTabsProfile(user: User | null): Promise<UserFloatingProfile | null> {
  if (!user) return null;
  if (isContactOnlyUser(user)) return 'contact';
  return 'emitter';
}

async function shouldManageUserBubble(): Promise<{
  profile: UserFloatingProfile;
} | null> {
  const token = await getStoredToken();
  if (!token) return null;

  let user: User | null = null;
  try {
    const raw = await getStoredUser();
    user = raw ? (JSON.parse(raw) as User) : null;
    if (!user) {
      user = await auth.me();
    }
  } catch {
    return null;
  }

  if (await isStationTrackerUser(user)) return null;

  const profile = await resolveTabsProfile(user);
  if (!profile) return null;

  return { profile };
}

async function syncFromSession(): Promise<void> {
  const ctx = await shouldManageUserBubble();
  if (!ctx) return;

  const enabled = await getUserFloatingBubbleEnabled(ctx.profile);
  await syncUserFloatingBubble(ctx.profile, enabled);
}

async function handleAppStateChange(state: AppStateStatus): Promise<void> {
  if (state !== 'active') return;

  const ctx = await shouldManageUserBubble();
  if (!ctx) return;

  const enabled = await getUserFloatingBubbleEnabled(ctx.profile);
  if (!enabled) return;

  await restoreUserFloatingBubble();
  await syncUserFloatingBubble(ctx.profile, true);
}

if (typeof AppState?.addEventListener === 'function') {
  AppState.addEventListener('change', (state) => {
    void handleAppStateChange(state);
  });
}

subscribeDisguiseMode(() => {
  void (async () => {
    const ctx = await shouldManageUserBubble();
    if (!ctx) return;
    await refreshUserFloatingBubbleAppearance(ctx.profile);
  })();
});

void syncFromSession();

export { syncFromSession as bootstrapUserFloatingBubble };
