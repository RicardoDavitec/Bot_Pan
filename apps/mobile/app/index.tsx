import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { auth, setToken } from '@/lib/api';
import { clearStorage, getStoredToken, setStoredRefreshToken, setStoredToken, setStoredUser } from '@/lib/storage';
import { clearDeviceSigninToken, getDeviceSigninToken } from '@/lib/device-signin';

export default function Index() {
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    function safeReplace(path: '/login' | '/(tabs)') {
      if (hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;
      router.replace(path);
    }

    const watchdog = setTimeout(() => {
      safeReplace('/login');
    }, 8000);

    async function bootstrap() {
      try {
        const token = await getStoredToken();
        if (token) {
          setToken(token);
          try {
            const user = await auth.me();
            await setStoredUser(JSON.stringify(user));
            safeReplace('/(tabs)');
            return;
          } catch {
            setToken(null);
            await clearStorage().catch(() => {});
          }
        }

        const deviceSigninToken = await getDeviceSigninToken();
        if (!deviceSigninToken) {
          safeReplace('/login');
          return;
        }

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

        safeReplace('/(tabs)');
      } catch {
        setToken(null);
        await clearStorage().catch(() => {});
        await clearDeviceSigninToken();
        safeReplace('/login');
      }
    }

    bootstrap();

    return () => {
      clearTimeout(watchdog);
    };
  }, [router]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
      <ActivityIndicator size="large" color="#005BBB" />
      <Text style={{ color: '#666666', marginTop: 16 }}>Carregando...</Text>
    </View>
  );
}
