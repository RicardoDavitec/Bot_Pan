import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { Vibration } from 'react-native';

const VIBRATION_PATTERN = [0, 700, 300, 700, 300, 700, 300, 700];

let alarmSound: Audio.Sound | null = null;
let running = false;

export function isEmergencyAlarmActive(): boolean {
  return running;
}

export async function startEmergencyAlarm(): Promise<void> {
  if (running) return;

  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
      interruptionModeIOS: InterruptionModeIOS.DoNotMix,
      interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
    });

    Vibration.vibrate(VIBRATION_PATTERN, true);

    const { sound } = await Audio.Sound.createAsync(
      require('../assets/emergency_alarm.wav'),
      { isLooping: true, shouldPlay: true, volume: 1.0 },
    );

    alarmSound = sound;
    running = true;
  } catch (error) {
    running = false;
    console.error('[EmergencyAlarm] Falha ao iniciar alarme:', error);
    throw error;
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
