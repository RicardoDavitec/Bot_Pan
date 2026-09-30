import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';
import { auth, contacts } from '@/lib/api';
import { subscribeProfileChanged } from '@/lib/profile-events';
import { showsSupportTab } from '@/lib/user-profile';

export default function CaregiverTabsLayout() {
  const [supportVisible, setSupportVisible] = useState(false);
  const [pendingInvites, setPendingInvites] = useState(0);
  const [profileVersion, setProfileVersion] = useState(0);

  useEffect(() => subscribeProfileChanged(() => setProfileVersion((v) => v + 1)), []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([auth.me(), contacts.listMyInvites().catch(() => [])])
      .then(([user, invites]) => {
        if (cancelled) return;
        setPendingInvites(invites.length);
        setSupportVisible(showsSupportTab(user, invites.length));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [profileVersion]);

  return (
    <Tabs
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
            <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '700' }}>Modo Cuidador</Text>
          </View>
        ),
        tabBarStyle: { backgroundColor: colors.primary, borderTopColor: 'rgba(255,255,255,0.25)' },
        tabBarActiveTintColor: colors.onPrimary,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.75)',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarLabel: 'Início',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="health-users"
        options={{
          title: 'Titulares',
          tabBarLabel: 'Titulares',
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertas',
          tabBarLabel: 'Alertas',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="samu"
        options={{
          title: 'Chat',
          tabBarLabel: 'Chat',
          tabBarIcon: ({ color, size }) => <Ionicons name="medkit-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Escala',
          tabBarLabel: 'Escala',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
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
        name="profile"
        options={{
          title: 'Configurações',
          tabBarLabel: 'Config',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
