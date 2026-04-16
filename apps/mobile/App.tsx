import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getAppExtra } from './src/runtimeConfig';

export default function App() {
  const extra = getAppExtra();
  const api = extra.apiBaseUrl ?? '(não definido)';
  const channel = extra.appChannel ?? '(não definido)';
  const variant = extra.appVariant ?? '(não definido)';

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Vita Guard</Text>
        <Text style={styles.subtitle}>
          Cliente mobile em React Native (Expo) + TypeScript, alinhado à stack web (Next.js) e API Nest.
        </Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Servidor comum (Nest)</Text>
          <Text style={styles.row}>
            <Text style={styles.label}>API base: </Text>
            {api}
          </Text>
          <Text style={styles.row}>
            <Text style={styles.label}>Canal (X-App-Channel): </Text>
            {channel}
          </Text>
          <Text style={styles.row}>
            <Text style={styles.label}>Variante build: </Text>
            {variant}
          </Text>
          <Text style={styles.hint}>
            Expo Go: crie <Text style={styles.mono}>.env</Text> a partir de <Text style={styles.mono}>.env.example</Text>{' '}
            (variáveis <Text style={styles.mono}>EXPO_PUBLIC_*</Text>) e reinicie o Metro. APK release: exporte{' '}
            <Text style={styles.mono}>API_BASE_URL</Text>, <Text style={styles.mono}>APP_CHANNEL</Text> e{' '}
            <Text style={styles.mono}>APP_VARIANT</Text> antes do prebuild. Flavors mainline/paralelo podem
            conviver no mesmo aparelho com o mesmo Nest.
          </Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mock estático legado</Text>
          <Text style={styles.hint}>
            Referência HTML em <Text style={styles.mono}>public/index.html</Text>. No computador (WSL ou Windows
            com o projeto em disco local): <Text style={styles.mono}>npm run dev:mock</Text> →{' '}
            <Text style={styles.mono}>http://127.0.0.1:3002/</Text> (só máquina de desenvolvimento; o Expo Go no
            celular não abre esse URL automaticamente).
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B5EA8' },
  scroll: { padding: 24, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#E3EEF9', marginBottom: 24, lineHeight: 22 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#CFDCEA',
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#003D7A', marginBottom: 12 },
  row: { fontSize: 14, color: '#1a1a1a', marginBottom: 6 },
  label: { fontWeight: '700', color: '#5C6B7F' },
  hint: { fontSize: 13, color: '#5C6B7F', marginTop: 10, lineHeight: 20 },
  mono: { fontFamily: 'monospace', fontSize: 12, color: '#0B5EA8' },
});
