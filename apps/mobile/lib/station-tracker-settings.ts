import AsyncStorage from '@react-native-async-storage/async-storage';

const FLOATING_BUBBLE_KEY = '@station_tracker_floating_bubble';

/** Padrao: desligado — usuario opta pelo modo flutuante. */
export async function getFloatingBubbleEnabled(): Promise<boolean> {
  const value = await AsyncStorage.getItem(FLOATING_BUBBLE_KEY);
  return value === '1';
}

export async function setFloatingBubbleEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(FLOATING_BUBBLE_KEY, enabled ? '1' : '0');
}
