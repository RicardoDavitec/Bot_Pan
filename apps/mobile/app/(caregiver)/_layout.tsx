import { Tabs } from 'expo-router';
import { View, Image, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';

export default function CaregiverTabsLayout() {
  const samuCaps = useSamuCapabilities();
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
          title: 'SAMU',
          tabBarLabel: 'SAMU',
          href: samuCaps.integrationEnabled ? undefined : null,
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
