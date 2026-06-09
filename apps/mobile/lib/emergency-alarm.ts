import { Audio } from 'expo-av';
import { Vibration } from 'react-native';

const VIBRATION_PATTERN = [0, 800, 300, 800, 300, 800];

let alarmSound: Audio.Sound | null = null;
let running = false;

export function isEmergencyAlarmActive(): boolean {
  return running;
}

export async function startEmergencyAlarm(): Promise<boolean> {
  if (running && alarmSound) return true;

  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    });

    if (alarmSound) {
      await alarmSound.stopAsync().catch(() => undefined);
      await alarmSound.unloadAsync().catch(() => undefined);
      alarmSound = null;
    }

    Vibration.vibrate(VIBRATION_PATTERN, true);

    const { sound } = await Audio.Sound.createAsync(
      require('../assets/emergency_alarm.wav'),
      { isLooping: true, shouldPlay: true, volume: 1.0 },
    );

    alarmSound = sound;
    running = true;
    return true;
  } catch (error) {
    running = false;
    console.error('[EmergencyAlarm] Falha ao iniciar alarme:', error);
    return false;
  }
}

export async function stopEmergencyAlarm(): Promise<void> {
  running = false;
  Vibration.cancel();

  if (!alarmSound) return;

  try {
    await alarmSound.stopAsync();
    await alarmSound.unloadAsync();
  } catch {
    // Ignora falha ao parar audio ja liberado.
  } finally {
    alarmSound = null;
  }
}
