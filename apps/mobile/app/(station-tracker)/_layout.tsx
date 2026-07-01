import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Linking, TouchableOpacity, View, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';

function isStationTrackerDeepLink(url: string): boolean {
  return /station-tracker/i.test(url);
}

export default function StationTrackerLayout() {
  const router = useRouter();

  useEffect(() => {
    const handleUrl = (url: string) => {
      if (isStationTrackerDeepLink(url)) {
        router.replace('/(station-tracker)');
      }
    };

    void Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    const subscription = Linking.addEventListener('url', (event) => {
      handleUrl(event.url);
    });

    return () => subscription.remove();
  }, [router]);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.onPrimary,
        headerTitle: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Image
              source={require('../../assets/icon-vitaguard.png')}
              style={{ width: 26, height: 26, borderRadius: 6 }}
              resizeMode="cover"
              accessibilityLabel="VitaGuard"
            />
            <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '700' }}>Rastreador</Text>
          </View>
        ),
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Rastreador de estacao',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/(station-tracker)/settings')}
              accessibilityLabel="Configuracoes do rastreador"
              style={{ marginRight: 4, padding: 4 }}
            >
              <Ionicons name="settings-outline" size={24} color={colors.onPrimary} />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen name="settings" options={{ title: 'Configuracoes' }} />
    </Stack>
  );
}
