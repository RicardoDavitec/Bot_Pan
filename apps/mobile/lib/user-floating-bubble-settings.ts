import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_FLOATING_KEY = '@user_floating_bubble';
const CONTACT_FLOATING_KEY = '@contact_floating_bubble';

export type UserFloatingProfile = 'emitter' | 'contact';

export async function getUserFloatingBubbleEnabled(profile: UserFloatingProfile): Promise<boolean> {
  const key = profile === 'contact' ? CONTACT_FLOATING_KEY : USER_FLOATING_KEY;
  const value = await AsyncStorage.getItem(key);
  return value === '1';
}

export async function setUserFloatingBubbleEnabled(
  profile: UserFloatingProfile,
  enabled: boolean,
): Promise<void> {
  const key = profile === 'contact' ? CONTACT_FLOATING_KEY : USER_FLOATING_KEY;
  await AsyncStorage.setItem(key, enabled ? '1' : '0');
}
