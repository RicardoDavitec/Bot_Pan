import { Stack } from 'expo-router';
import { View, Image, Text } from 'react-native';
import { colors } from '@/lib/theme';

export default function StationTrackerLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Rastreador de estacao' }} />
    </Stack>
  );
}
