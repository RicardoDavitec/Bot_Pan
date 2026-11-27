import { Tabs, useRouter, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, View, Image, Text } from 'react-native';
import { CodigoAba } from '@/components/CodigoAba';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';
import { CAMOUFLAGE_APP_NAME, camouflageCopy } from '@/lib/camouflage-copy';
import { getDisguiseMode, subscribeDisguiseMode } from '@/lib/settings';
import { bootstrapUserFloatingBubble } from '@/lib/user-floating-lifecycle';
import { restoreUserFloatingBubble } from '@/lib/user-floating-bubble';
import { auth, caregivers, contacts, type User } from '@/lib/api';
import { subscribeProfileChanged } from '@/lib/profile-events';
import {
  canBeContact,
  hasHealth,
  isTitular,
  showsAlertHome,
  showsReceivedAlerts,
  showsSupportTab,
} from '@/lib/user-profile';
import {
  fetchCoverageCapabilities,
  readCachedCoverage,
  type CoverageCapabilitiesResponse,
} from '@/lib/coverage-capabilities';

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
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [pendingInvites, setPendingInvites] = useState(0);
  const [profileVersion, setProfileVersion] = useState(0);
  const [coverage, setCoverage] = useState<CoverageCapabilitiesResponse | null>(null);

  useEffect(() => subscribeProfileChanged(() => setProfileVersion((v) => v + 1)), []);

  useEffect(() => {
    let cancelled = false;
    void readCachedCoverage().then((cached) => {
      if (!cancelled) setCoverage(cached);
    });
    void fetchCoverageCapabilities().then((fresh) => {
      if (!cancelled) setCoverage(fresh);
    });
    return () => {
      cancelled = true;
    };
  }, [profileVersion]);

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
        if (!cancelled) setProfileUser(user);
        contacts
          .listMyInvites()
          .then((invites) => {
            if (!cancelled) setPendingInvites(invites.length);
          })
          .catch(() => {});
        const healthSelf = isTitular(user) && hasHealth(user);
        if (healthSelf) {
          if (!cancelled) setPeopleTab(true);
          return;
        }
        if (!canBeContact(user)) {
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
  }, [profileVersion]);

  const profileKnown = profileUser !== null;
  const caps = coverage?.capabilities;
  const homeVisible = (!profileKnown || showsAlertHome(profileUser)) && caps?.panic !== false;
  const receivedVisible = !profileKnown || showsReceivedAlerts(profileUser);
  const supportVisible = profileKnown && showsSupportTab(profileUser, pendingInvites);
  // Aba Chat: sala VitaGuard/portal Pânico ≥ N2 (caps.chat) e/ou CRU SAMU = N4 ∩ SAMU (caps.samu).
  // Até carregar o cache, mantém a aba (fail-open de navegação; conteúdo interno é gated).
  const chatVisible = caps ? caps.chat || caps.samu : true;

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
    <View style={{ flex: 1 }}>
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
          href: homeVisible ? undefined : null,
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
          href: receivedVisible ? undefined : null,
          title: 'Alerta',
          tabBarLabel: 'Alerta',
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="samu"
        options={{
          title: 'Chat',
          tabBarLabel: 'Chat',
          href: chatVisible ? '/(tabs)/samu' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="call" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="contacts"
        options={{
          title: peopleTab && caps?.health !== false ? 'Contatos e cuidadores' : 'Contatos',
          tabBarLabel: peopleTab && caps?.health !== false ? 'Pessoas' : 'Contatos',
          tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="support"
        options={{
          href: supportVisible ? undefined : null,
          title: 'Quem eu apoio',
          tabBarLabel: 'Apoio',
          tabBarBadge: pendingInvites > 0 ? pendingInvites : undefined,
          tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size} color={color} />,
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
    <CodigoAba />
    </View>
  );
}
