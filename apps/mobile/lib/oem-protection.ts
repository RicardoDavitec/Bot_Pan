import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Linking, NativeModules, Platform } from 'react-native';
import { CAMOUFLAGE_APP_NAME } from '@/lib/camouflage-copy';
import {
  resolveOemProfile,
  stepState,
  type OemProfile,
  type OemStep,
  type OemStepState,
} from '@/lib/oem-profiles';
import { EMERGENCY_CHANNEL_ID, ensureEmergencyNotificationChannel } from '@/lib/panic-notification';
import { getDisguiseMode } from '@/lib/settings';

const { OverlayPermission } = NativeModules;
const CONFIRMED_KEY = '@panico_oem_confirmed_steps';
export const PROTECTION_TEST_DELAY_S = 20;

export type OemStepView = OemStep & { state: OemStepState };

export function currentOemProfile(): OemProfile {
  const c = (Platform.constants ?? {}) as { Manufacturer?: string; Brand?: string; Model?: string };
  return resolveOemProfile({ manufacturer: c.Manufacturer, brand: c.Brand, model: c.Model });
}

async function readConfirmed(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(CONFIRMED_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export async function setStepConfirmed(stepId: string, confirmed: boolean): Promise<void> {
  const ids = await readConfirmed();
  if (confirmed) ids.add(stepId);
  else ids.delete(stepId);
  await AsyncStorage.setItem(CONFIRMED_KEY, JSON.stringify([...ids])).catch(() => undefined);
}

/** Leitura do sistema; `null` quando a camada nativa falha (o passo vira NAO_VERIFICAVEL). */
async function readStep(step: OemStep): Promise<boolean | null> {
  try {
    switch (step.kind) {
      case 'NOTIFICATIONS':
        return (await Notifications.getPermissionsAsync()).status === 'granted';
      case 'FULL_SCREEN_INTENT':
        return Boolean(await OverlayPermission.isFullScreenIntentGranted());
      case 'BATTERY_EXEMPT':
        return Boolean(await OverlayPermission.isIgnoringBatteryOptimizations());
      default:
        return null;
    }
  } catch {
    return null;
  }
}

export async function loadOemSteps(profile: OemProfile = currentOemProfile()): Promise<OemStepView[]> {
  const confirmed = await readConfirmed();
  return Promise.all(
    profile.steps.map(async (step) => ({
      ...step,
      state: stepState(step, step.verifiable === true ? await readStep(step) : null, confirmed.has(step.id)),
    })),
  );
}

/** Abre a tela do sistema/fabricante; sem rota conhecida, abre os detalhes do app. */
export async function openOemStep(step: OemStep): Promise<void> {
  if (step.kind === 'NOTIFICATIONS') {
    await Notifications.requestPermissionsAsync().catch(() => undefined);
  }
  if (step.kind === 'PIN_RECENTS') return;
  if (Platform.OS !== 'android' || !OverlayPermission?.openOemSettings) {
    await Linking.openSettings().catch(() => undefined);
    return;
  }
  try {
    await OverlayPermission.openOemSettings(step.kind);
  } catch {
    await Linking.openSettings().catch(() => undefined);
  }
}

/**
 * "Testar protecao": agenda um alarme local no canal de emergencia. O usuario fecha o app (arrasta
 * dos recentes) e bloqueia a tela; se o alarme tocar, a entrega local funciona. No modo discreto o
 * texto nao menciona emergencia.
 */
export async function scheduleProtectionTest(): Promise<void> {
  await ensureEmergencyNotificationChannel();
  const disguise = await getDisguiseMode();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: disguise ? CAMOUFLAGE_APP_NAME : 'Teste de protecao',
      body: disguise
        ? 'Lembrete: registre sua proxima refeicao.'
        : 'Se voce ouviu este alarme com o app fechado, a protecao esta funcionando.',
      data: { type: 'protection-test' },
      sound: 'emergency_alarm',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: PROTECTION_TEST_DELAY_S,
      channelId: EMERGENCY_CHANNEL_ID,
    },
  });
}
