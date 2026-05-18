import { useEffect } from 'react';
import { Platform, Vibration } from 'react-native';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';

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

export default function RootLayout() {
  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const panicEventId = notification.request.content.data?.panicEventId;
      if (typeof panicEventId !== 'string' || panicEventId.length === 0) {
        return;
      }

      // Reforca alerta em foreground para o contato perceber o evento imediatamente.
      Vibration.vibrate([0, 500, 250, 500]);
    });

    return () => {
      receivedSub.remove();
    };
  }, []);

  return (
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
  );
}
