import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isEmergencyAlarmAudioUnlocked,
  startEmergencyAlarm,
  stopEmergencyAlarm,
} from './emergency-alarm';
import {
  fetchAlarmSettings,
  loadAlarmLocalSettings,
  pushAlarmSettings,
  saveAlarmLocalSettings,
  type AlarmLocalSettings,
} from './local-settings';
import { useAuth } from '../auth/auth-context';

type AlarmEvent = {
  id: string;
  eventType: string;
  createdAt: string;
};

export function useLiveEventAlarm() {
  const [alarmSettings, setAlarmSettings] = useState<AlarmLocalSettings>(() => loadAlarmLocalSettings());
  const [activeAlarmEvent, setActiveAlarmEvent] = useState<AlarmEvent | null>(null);
  const [alarmVisible, setAlarmVisible] = useState(false);
  const [audioReady, setAudioReady] = useState(() => isEmergencyAlarmAudioUnlocked());

  const alarmSettingsRef = useRef(alarmSettings);
  alarmSettingsRef.current = alarmSettings;
  const { apiClient } = useAuth();

  useEffect(() => {
    void fetchAlarmSettings(apiClient).then((remote) => remote && setAlarmSettings(remote));
  }, [apiClient]);

  useEffect(() => {
    const syncAudioReady = () => {
      setAudioReady(isEmergencyAlarmAudioUnlocked());
    };

    document.addEventListener('pointerdown', syncAudioReady);
    document.addEventListener('keydown', syncAudioReady);

    return () => {
      document.removeEventListener('pointerdown', syncAudioReady);
      document.removeEventListener('keydown', syncAudioReady);
      stopEmergencyAlarm();
    };
  }, []);

  const updateAlarmSettings = useCallback((patch: Partial<AlarmLocalSettings>) => {
    setAlarmSettings((prev) => {
      const next = { ...prev, ...patch };
      saveAlarmLocalSettings(next);
      pushAlarmSettings(apiClient, next);
      if (patch.soundEnabled === false) {
        stopEmergencyAlarm();
      }
      return next;
    });
  }, [apiClient]);

  const dismissAlarm = useCallback(() => {
    stopEmergencyAlarm();
    setAlarmVisible(false);
    setActiveAlarmEvent(null);
  }, []);

  const triggerAlarm = useCallback((event: AlarmEvent) => {
    if (event.eventType !== 'PANIC' && event.eventType !== 'HEALTH') return;

    if (alarmSettingsRef.current.soundEnabled) {
      void startEmergencyAlarm(event.eventType).then((ok) => {
        setAudioReady(ok);
      });
    }

    if (alarmSettingsRef.current.visualEnabled) {
      setActiveAlarmEvent(event);
      setAlarmVisible(true);
    }
  }, []);

  return {
    alarmSettings,
    activeAlarmEvent,
    alarmVisible,
    audioReady,
    updateAlarmSettings,
    triggerAlarm,
    dismissAlarm,
  };
}
