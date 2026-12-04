import '@/lib/register-panic-background';
import '@/lib/register-station-tracking';
import '@/lib/user-floating-lifecycle';
import { useEffect, useState } from 'react';
import { AppState, Keyboard, Platform, type AppStateStatus } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AlertProvider, useAlert } from '@/contexts/AlertContext';
import { AcknowledgeAlertModal } from '@/components/AcknowledgeAlertModal';
import { RoomOpenAlarm } from '@/components/RoomOpenAlarm';
import { AppUpdateModal } from '@/components/AppUpdateModal';
import { checkAppUpdate, type LatestAppRelease } from '@/lib/app-update';
import {
  getInitialPanicDeepLink,
  resolveAlertFromDeepLink,
  setupPanicDeepLinkListener,
} from '@/lib/deep-link-panic';
import {
  markUserAsAlertRecipient,
  OPEN_ALERT_POLL_INTERVAL_MS,
  shouldPollForOpenAlerts,
} from '@/lib/alert-poll-policy';
import { tryShowNextOpenAlert } from '@/lib/open-received-alert-flow';
import { stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';
import {
  bootstrapEmergencyNotifications,
  getInitialPanicNotification,
  parsePanicNotification,
} from '@/lib/panic-notification';
import { panicEvents } from '@/lib/api';
import {
  isAlertHandled,
  rememberAlertedEvent,
} from '@/lib/open-received-alerts';
import { consumePendingPanicAlert } from '@/lib/pending-panic-alert';
import { registerPushTokenIfPossible } from '@/lib/push-notifications';
import { getStoredUser } from '@/lib/storage';

function RootLayoutContent() {
  const { alert, showAlert, closeAlert } = useAlert();
  const router = useRouter();
  const [updatePrompt, setUpdatePrompt] = useState<{
    latest: LatestAppRelease;
    localBuildNumber: number;
    required?: boolean;
  } | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') Keyboard.dismiss();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    void checkAppUpdate().then((result) => {
      if (result.status === 'update_available' || result.status === 'update_required') {
        setUpdatePrompt({
          latest: result.latest,
          localBuildNumber: result.localBuildNumber,
          required: result.status === 'update_required',
        });
      }
    });
  }, []);

  useEffect(() => {
    /** Notificacao/toque/cold start: para pulsos headless e abre modal (som so no modal). */
    const openPanicAlert = async (
      payload: ReturnType<typeof parsePanicNotification>,
    ) => {
      if (!payload) return;
      if (await isAlertHandled(payload.eventId)) return;

      await stopPanicAlarmLoop();

      rememberAlertedEvent(payload.eventId);
      void markUserAsAlertRecipient();
      console.log('[Notification] Abrindo alerta para evento:', payload.eventId);

      showAlert(payload);

      panicEvents.getReceived(payload.eventId).catch((error) => {
        console.error('[Notification] Erro ao buscar detalhes:', error);
      });
    };

    const openFromDeepLink = async (url: string) => {
      const payload = await resolveAlertFromDeepLink(url);
      await openPanicAlert(payload);
    };

    void bootstrapEmergencyNotifications();

    void getStoredUser()
      .then((raw) => {
        if (!raw) return null;
        return JSON.parse(raw) as { id?: string };
      })
      .then((user) => {
        if (user?.id) {
          registerPushTokenIfPossible(user.id).catch(() => {});
        }
      })
      .catch(() => {});

    void consumePendingPanicAlert().then((payload) => void openPanicAlert(payload));
    void getInitialPanicNotification().then((payload) => void openPanicAlert(payload));
    void getInitialPanicDeepLink().then((url) => {
      if (url) void openFromDeepLink(url);
    });

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const payload = parsePanicNotification(notification);
      if (!payload) return;

      void bootstrapEmergencyNotifications().then(() => {
        void openPanicAlert(payload);
      });
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      void openPanicAlert(parsePanicNotification(response.notification));
    });

    const deepLinkUnsub = setupPanicDeepLinkListener((url) => {
      void openFromDeepLink(url);
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
      deepLinkUnsub();
    };
  }, [showAlert]);

  useEffect(() => {
    const refreshOnForeground = async (state: AppStateStatus) => {
      if (state !== 'active') return;

      try {
        const rawUser = await getStoredUser();
        const user = rawUser ? (JSON.parse(rawUser) as { id?: string }) : null;
        if (user?.id) {
          registerPushTokenIfPossible(user.id).catch(() => {});
        }
      } catch {
        // Ignora falha ao renovar token push.
      }

      if (alert) return;

      try {
        if (!(await shouldPollForOpenAlerts())) return;
        await tryShowNextOpenAlert(showAlert);
      } catch {
        // Ignora falha de rede no poll ao voltar ao foreground.
      }
    };

    const subscription = AppState.addEventListener('change', (state) => {
      void refreshOnForeground(state);
    });

    return () => subscription.remove();
  }, [showAlert, alert]);

  useEffect(() => {
    let cancelled = false;

    const pollOpenAlerts = async () => {
      if (cancelled || alert) return;

      try {
        if (!(await shouldPollForOpenAlerts())) return;
        await tryShowNextOpenAlert(showAlert);
      } catch {
        // Ignora falha de rede no poll.
      }
    };

    const interval = setInterval(() => {
      void pollOpenAlerts();
    }, OPEN_ALERT_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [showAlert, alert]);

  useEffect(() => {
    return () => {
      void stopPanicAlarmLoop();
    };
  }, []);

  const handleAcknowledge = () => {
    closeAlert();
    router.replace('/(tabs)/received');
  };

  return (
    <>
      <RoomOpenAlarm />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#005BBB' },
          headerTintColor: '#FFFFFF',
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Entrar' }} />
        <Stack.Screen name="forgot-password" options={{ title: 'Nova senha' }} />
        <Stack.Screen name="register" options={{ title: 'Cadastro' }} />
        <Stack.Screen name="change-password" options={{ title: 'Nova senha' }} />
        <Stack.Screen name="alert-permissions" options={{ title: 'Permissoes de alerta' }} />
        <Stack.Screen name="device-protection" options={{ title: 'Protecao do aparelho' }} />
        <Stack.Screen name="buscar-cuidador" options={{ title: 'Buscar cuidador' }} />
        <Stack.Screen name="cuidador-chat" options={{ title: 'Chat com cuidador' }} />
        <Stack.Screen name="evento-sala" options={{ title: 'Sala do socorro' }} />
        <Stack.Screen name="evento-salas" options={{ title: 'Salas de socorro' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="alerta/[id]" options={{ headerShown: false }} />
      </Stack>

      {alert && (
        <AcknowledgeAlertModal
          visible={!!alert}
          eventId={alert.eventId}
          ownerName={alert.ownerName}
          ownerPhone={alert.ownerPhone}
          latitude={alert.latitude}
          longitude={alert.longitude}
          address={alert.address}
          onAcknowledge={handleAcknowledge}
        />
      )}

      {updatePrompt ? (
        <AppUpdateModal
          visible
          latest={updatePrompt.latest}
          localBuildNumber={updatePrompt.localBuildNumber}
          required={updatePrompt.required}
          onDismiss={() => setUpdatePrompt(null)}
        />
      ) : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <AlertProvider>
      <RootLayoutContent />
    </AlertProvider>
  );
}
