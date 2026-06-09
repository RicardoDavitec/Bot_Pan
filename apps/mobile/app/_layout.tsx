import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AlertProvider, useAlert } from '@/contexts/AlertContext';
import { AcknowledgeAlertModal } from '@/components/AcknowledgeAlertModal';
import { startPanicAlarmLoop, stopPanicAlarmLoop } from '@/lib/panic-alarm-loop';
import {
  configureForegroundNotificationHandler,
  ensureEmergencyNotificationChannel,
  getInitialPanicNotification,
  parsePanicNotification,
} from '@/lib/panic-notification';
import { panicEvents } from '@/lib/api';

void ensureEmergencyNotificationChannel();
configureForegroundNotificationHandler();

function RootLayoutContent() {
  const { alert, showAlert, closeAlert } = useAlert();
  useEffect(() => {
    const openPanicAlert = (payload: ReturnType<typeof parsePanicNotification>) => {
      if (!payload) return;

      console.log('[Notification] Abrindo alerta para evento:', payload.eventId);
      showAlert(payload);
      void startPanicAlarmLoop(payload);

      panicEvents.getReceived(payload.eventId).catch((error) => {
        console.error('[Notification] Erro ao buscar detalhes:', error);
      });
    };

    void getInitialPanicNotification().then(openPanicAlert);

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      openPanicAlert(parsePanicNotification(notification));
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
      openPanicAlert(parsePanicNotification(response.notification));
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
      void stopPanicAlarmLoop();
    };
  }, [showAlert]);

  const handleAcknowledge = (status: 'ACKNOWLEDGED' | 'REJECTED') => {
    console.log('[Modal] Reconhecimento:', status);
    void stopPanicAlarmLoop();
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
          onDismiss={() => {
            void stopPanicAlarmLoop();
            closeAlert();
          }}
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
