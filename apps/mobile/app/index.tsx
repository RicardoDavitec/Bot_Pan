import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { auth, setToken } from '@/lib/api';
import { getStoredToken, setStoredRefreshToken, setStoredToken, setStoredUser } from '@/lib/storage';
import { clearDeviceSigninToken, getDeviceSigninToken } from '@/lib/device-signin';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    async function bootstrap() {
      const token = await getStoredToken();
      if (token) {
        setToken(token);
        router.replace('/(tabs)');
        return;
      }

      const deviceSigninToken = await getDeviceSigninToken();
      if (!deviceSigninToken) {
        router.replace('/login');
        return;
      }

      try {
        const res = await auth.deviceSignin(deviceSigninToken);
        const access = res?.access_token ?? res?.accessToken;
        const refresh = res?.refresh_token ?? res?.refreshToken;

        if (!access) {
          throw new Error('Resposta sem access token');
        }

        setToken(access);
        await setStoredToken(access);
        if (refresh) await setStoredRefreshToken(refresh);

        try {
          const user = await auth.me();
          await setStoredUser(JSON.stringify(user));
        } catch {}

        router.replace('/(tabs)');
      } catch {
        await clearDeviceSigninToken();
        router.replace('/login');
      }
    }

    bootstrap();
  }, [router]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
      <ActivityIndicator size="large" color="#005BBB" />
      <Text style={{ color: '#666666', marginTop: 16 }}>Carregando...</Text>
    </View>
  );
}
