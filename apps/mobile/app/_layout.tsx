import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AlertProvider, useAlert } from '@/contexts/AlertContext';
import { AcknowledgeAlertModal } from '@/components/AcknowledgeAlertModal';
import { stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';
import {
  bootstrapEmergencyNotifications,
  getInitialPanicNotification,
  parsePanicNotification,
} from '@/lib/panic-notification';
import { panicEvents } from '@/lib/api';
import {
  findNextUnalertedOpenEvent,
  isAlertHandled,
  markAlertHandled,
  rememberAlertedEvent,
} from '@/lib/open-received-alerts';

function RootLayoutContent() {
  const { alert, showAlert, closeAlert } = useAlert();

  useEffect(() => {
    const openPanicAlert = async (payload: ReturnType<typeof parsePanicNotification>) => {
      if (!payload) return;
      if (await isAlertHandled(payload.eventId)) return;

      rememberAlertedEvent(payload.eventId);
      console.log('[Notification] Abrindo alerta para evento:', payload.eventId);
      showAlert(payload);

      panicEvents.getReceived(payload.eventId).catch((error) => {
        console.error('[Notification] Erro ao buscar detalhes:', error);
      });
    };

    void bootstrapEmergencyNotifications();

    void getInitialPanicNotification().then((payload) => void openPanicAlert(payload));

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      void bootstrapEmergencyNotifications().then(() => {
        void openPanicAlert(parsePanicNotification(notification));
      });
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      void openPanicAlert(parsePanicNotification(response.notification));
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [showAlert]);

  useEffect(() => {
    const pollOpenAlerts = async () => {
      try {
        const payload = await findNextUnalertedOpenEvent();
        if (payload) showAlert(payload);
      } catch {
        // Ignora falha de rede no poll.
      }
    };

    const interval = setInterval(pollOpenAlerts, 10000);
    return () => clearInterval(interval);
  }, [showAlert]);

  useEffect(() => {
    return () => {
      void stopPanicAlarmLoop();
    };
  }, []);

  const handleAcknowledge = () => {
    console.log('[Modal] Reconhecimento obrigatorio');
    void stopPanicAlarmLoop();
    const eventId = alert?.eventId;
    if (eventId) {
      void markAlertHandled(eventId);
      panicEvents.markRead(eventId).catch(() => {});
    }
    closeAlert();
  };

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#005BBB' },
          headerTintColor: '#FFFFFF',
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Entrar' }} />
        <Stack.Screen name="register" options={{ title: 'Cadastro' }} />
        <Stack.Screen name="change-password" options={{ title: 'Nova senha' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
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
