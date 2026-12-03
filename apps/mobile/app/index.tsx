import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { auth, setToken, type User } from '@/lib/api';
import { clearStorage, getStoredToken, setStoredRefreshToken, setStoredToken, setStoredUser } from '@/lib/storage';
import { clearDeviceSigninToken, getDeviceSigninToken } from '@/lib/device-signin';
import { registerPushTokenIfPossible } from '@/lib/push-notifications';
import { resolvePostAuthRoute, type PostAuthRoute } from '@/lib/user-profile';

export default function Index() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    function safeReplace(path: PostAuthRoute | '/login') {
      if (hasNavigatedRef.current) return;
      hasNavigatedRef.current = true;
      router.replace(path);
    }

    const watchdog = setTimeout(() => {
      safeReplace('/login');
    }, 8000);

    async function enterApp(user?: User) {
      if (user?.id) {
        registerPushTokenIfPossible(user.id).catch(() => {});
      }
      if (user) {
        safeReplace(await resolvePostAuthRoute(user));
        return;
      }
      safeReplace('/(tabs)');
    }

    async function bootstrap() {
      try {
        const token = await getStoredToken();
        if (token) {
          setToken(token);
          try {
            const user = await auth.me();
            await setStoredUser(JSON.stringify(user));
            await enterApp(user);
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

        let user: User | undefined;
        try {
          user = await auth.me();
          await setStoredUser(JSON.stringify(user));
        } catch {}

        await enterApp(user);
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
      <Elemento className="elemento elemento-painel" data-maint-id="pboot1">
          <span className="maint-tag" style={marca.estilo}>pboot1</span>
        </Elemento>
      <ActivityIndicator size="large" color="#005BBB" />
      <Text style={{ color: '#666666', marginTop: 16 }}>Carregando...</Text>
    </View>
  );
}
