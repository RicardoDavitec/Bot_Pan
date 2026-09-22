import { Tabs, useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, View, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';
import { CAMOUFLAGE_APP_NAME, camouflageCopy } from '@/lib/camouflage-copy';
import { getDisguiseMode, subscribeDisguiseMode } from '@/lib/settings';
import { bootstrapUserFloatingBubble } from '@/lib/user-floating-lifecycle';
import { restoreUserFloatingBubble } from '@/lib/user-floating-bubble';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { auth, caregivers } from '@/lib/api';

function handleFloatingDeepLink(url: string, router: ReturnType<typeof useRouter>) {
  if (/panic-home/i.test(url)) {
    router.replace('/(tabs)');
    return;
  }
  if (/alert-received/i.test(url)) {
    router.replace('/(tabs)/received');
  }
}

export default function TabsLayout() {
  const router = useRouter();
  const [disguiseMode, setDisguiseMode] = useState(false);
  const [peopleTab, setPeopleTab] = useState(false);
  const samuCaps = useSamuCapabilities();

  useEffect(() => {
    getDisguiseMode().then(setDisguiseMode).catch(() => {});
    return subscribeDisguiseMode(setDisguiseMode);
  }, []);

  useEffect(() => {
    void bootstrapUserFloatingBubble();
  }, []);

  useEffect(() => {
    let cancelled = false;
    auth
      .me()
      .then(async (user) => {
        const healthSelf =
          !user.supportOnly && (user.service === 'HEALTH' || user.service === 'BOTH');
        if (healthSelf) {
          if (!cancelled) setPeopleTab(true);
          return;
        }
        if (!user.supportOnly) {
          if (!cancelled) setPeopleTab(false);
          return;
        }
        const context = await caregivers.searchContext().catch(() => ({ titulars: [] }));
        if (!cancelled) setPeopleTab(context.titulars.length > 0);
      })
      .catch(() => {
        if (!cancelled) setPeopleTab(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      void restoreUserFloatingBubble();
    }, []),
  );

  useEffect(() => {
    const onUrl = (url: string) => handleFloatingDeepLink(url, router);

    void Linking.getInitialURL().then((url) => {
      if (url) onUrl(url);
    });

    const subscription = Linking.addEventListener('url', (event) => {
      onUrl(event.url);
    });

    return () => subscription.remove();
  }, [router]);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: disguiseMode ? '#43A047' : colors.primary },
        headerTintColor: colors.onPrimary,
        headerTitle: disguiseMode
          ? () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 20 }}>🥗</Text>
                <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '700' }}>
                  {CAMOUFLAGE_APP_NAME}
                </Text>
              </View>
            )
          : () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Image
                  source={require('../../assets/icon-vitaguard.png')}
                  style={{ width: 26, height: 26, borderRadius: 6 }}
                  resizeMode="cover"
                  accessibilityLabel="VitaGuard"
                />
                <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '700' }}>VitaGuard</Text>
              </View>
            ),
        tabBarStyle: {
          backgroundColor: disguiseMode ? '#43A047' : colors.primary,
          borderTopColor: 'rgba(255,255,255,0.25)',
        },
        tabBarActiveTintColor: colors.onPrimary,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.75)',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: disguiseMode ? camouflageCopy.tabTitle : 'Saude',
          tabBarLabel: disguiseMode ? camouflageCopy.tabLabel : 'Saude',
          tabBarIcon: ({ color, size }) =>
            disguiseMode ? (
              <Ionicons name="nutrition" size={size} color={color} />
            ) : (
              <Ionicons name="medical" size={size} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="received"
        options={{
          title: 'Alerta',
          tabBarLabel: 'Alerta',
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="samu"
        options={{
          title: 'SAMU 192',
          tabBarLabel: '192',
          href: samuCaps.integrationEnabled ? '/(tabs)/samu' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="call" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="contacts"
        options={{
          title: peopleTab ? 'Contatos e cuidadores' : 'Contatos',
          tabBarLabel: peopleTab ? 'Pessoas' : 'Contatos',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Configurações',
          tabBarLabel: 'Configurações',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
