import { useEffect, useRef, useState } from 'react';
import { Platform, Vibration } from 'react-native';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { AlertProvider, useAlert } from '@/contexts/AlertContext';
import { AcknowledgeAlertModal } from '@/components/AcknowledgeAlertModal';
import { panicEvents, type PanicEventReceived } from '@/lib/api';

// Criação do canal de alerta o mais cedo possível — antes de qualquer useEffect
if (Platform.OS === 'android') {
  Notifications.setNotificationChannelAsync('emergency-alerts', {
    name: 'Alertas de emergencia',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 400, 250, 400, 250, 650],
    lightColor: '#FF3B30',
    sound: 'default',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: true,
  }).catch(() => {});
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

function RootLayoutContent() {
  const { alert, showAlert, closeAlert } = useAlert();
  const vibrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [eventDetails, setEventDetails] = useState<PanicEventReceived | null>(null);

  useEffect(() => {
    const stopAlarmVibration = () => {
      if (vibrationTimerRef.current) {
        clearTimeout(vibrationTimerRef.current);
        vibrationTimerRef.current = null;
      }
      Vibration.cancel();
    };

    const startAlarmVibration = () => {
      Vibration.vibrate([0, 700, 300, 700, 300, 700], true);
    };

    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const panicEventId = notification.request.content.data?.panicEventId;
      const ownerName = notification.request.content.data?.ownerName || 'Pessoa';
      const ownerPhone = notification.request.content.data?.ownerPhone;
      const latitude = notification.request.content.data?.latitude ? parseFloat(notification.request.content.data.latitude) : undefined;
      const longitude = notification.request.content.data?.longitude ? parseFloat(notification.request.content.data.longitude) : undefined;
      const address = notification.request.content.data?.address;

      if (typeof panicEventId !== 'string' || panicEventId.length === 0) {
        return;
      }

      // Mostrar modal IMEDIATAMENTE com dados da notificação
      console.log('[Notification] Mostrando alerta para evento:', panicEventId);
      showAlert({
        eventId: panicEventId,
        ownerName,
        ownerPhone,
        latitude,
        longitude,
        address,
      });

      // Iniciar vibração
      startAlarmVibration();

      // Buscar detalhes em background (não bloqueia modal)
      panicEvents
        .getReceived(panicEventId)
        .then((eventData) => {
          console.log('[Notification] Detalhes do evento carregados');
          setEventDetails(eventData);
        })
        .catch((error) => {
          console.error('[Notification] Erro ao buscar detalhes:', error);
        });
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener(() => {
      // Parar vibração quando o usuário interage com a notificação
      Vibration.cancel();
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
      if (vibrationTimerRef.current) {
        clearTimeout(vibrationTimerRef.current);
      }
      Vibration.cancel();
    };
  }, [showAlert]);

  const handleAcknowledge = (status: 'ACKNOWLEDGED' | 'REJECTED') => {
    console.log('[Modal] Reconhecimento:', status);
    Vibration.cancel();
    closeAlert();
    setEventDetails(null);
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
            closeAlert();
            setEventDetails(null);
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
