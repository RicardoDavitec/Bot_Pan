import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { auth, caregivers, setToken, type CaregiverProfile } from '@/lib/api';
import { clearStorage } from '@/lib/storage';
import { clearDeviceSigninToken } from '@/lib/device-signin';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { AboutSystem } from '@/components/AboutSystem';
import {
  fetchCoverageCapabilities,
  readCachedCoverage,
  type CoverageCapabilitiesResponse,
} from '@/lib/coverage-capabilities';

export default function CaregiverProfileScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [profile, setProfile] = useState<CaregiverProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roomToolOpen, setRoomToolOpen] = useState(false);
  const [roomJoinEnabled, setRoomJoinEnabled] = useState(true);
  const [roomPrivateEnabled, setRoomPrivateEnabled] = useState(true);
  const [coverage, setCoverage] = useState<CoverageCapabilitiesResponse | null>(null);

  const roomPrefsEditable = coverage?.capabilities.chat === true;

  function load() {
    setLoading(true);
    setError('');
    void readCachedCoverage().then(setCoverage).catch(() => {});
    void fetchCoverageCapabilities().then(setCoverage).catch(() => {});
    auth
      .me()
      .then((user) => {
        setRoomToolOpen(user.roomToolOpen === true);
        setRoomJoinEnabled(user.roomJoinEnabled !== false);
        setRoomPrivateEnabled(user.roomPrivateEnabled !== false);
      })
      .catch(() => setRoomToolOpen(false));
    caregivers
      .me()
      .then(setProfile)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Falha ao carregar perfil');
      })
      .finally(() => setLoading(false));
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function handleLogout() {
    await auth.logout().catch(() => {});
    setToken(null);
    await clearStorage().catch(() => {});
    await clearDeviceSigninToken();
    router.replace('/login');
  }

  function confirmLogout() {
    Alert.alert('Sair da conta', 'Deseja encerrar a sessão neste dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => void handleLogout() },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Elemento className="elemento elemento-painel" data-maint-id="pcupr1">
        <span className="maint-tag" style={marca.estilo}>pcupr1</span>
      </Elemento>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmcpr1">
          <span className="maint-tag" style={marca.estilo}>qmcpr1</span>
        </Elemento>
        <Text style={styles.sectionTitle}>Perfil de cuidador</Text>
        <Text style={styles.label}>Nome</Text>
        <Text style={styles.value}>{profile?.name ?? '—'}</Text>
        <Text style={styles.label}>E-mail</Text>
        <Text style={styles.value}>{profile?.email ?? '—'}</Text>
        <Text style={styles.label}>Telefone</Text>
        <Text style={styles.value}>{profile?.phone ?? '—'}</Text>
        <Text style={styles.label}>CPF</Text>
        <Text style={styles.value}>{profile?.cpf ?? '—'}</Text>
        {profile?.notes ? (
          <>
            <Text style={styles.label}>Observações</Text>
            <Text style={styles.value}>{profile.notes}</Text>
          </>
        ) : null}
      </View>

      {roomPrefsEditable && roomToolOpen ? (
        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmcpf1">
            <span className="maint-tag" style={marca.estilo}>qmcpf1</span>
          </Elemento>
          <Text style={styles.sectionTitle}>Preferências</Text>
          <View style={styles.prefRow}>
            <Text style={styles.value}>Permitir MINHA inclusão/participação na Sala de comunicação</Text>
            <Switch
              value={roomJoinEnabled}
              onValueChange={(value) => {
                setRoomJoinEnabled(value);
                void auth.updateMe({ roomJoinEnabled: value }).catch(() => {});
              }}
            />
          </View>
          <View style={styles.prefRow}>
            <Text style={styles.value}>Permitir que conversem comigo no modo privado</Text>
            <Switch
              value={roomPrivateEnabled}
              onValueChange={(value) => {
                setRoomPrivateEnabled(value);
                void auth.updateMe({ roomPrivateEnabled: value }).catch(() => {});
              }}
            />
          </View>
        </View>
      ) : null}

      <AboutSystem />

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmcct1">
          <span className="maint-tag" style={marca.estilo}>qmcct1</span>
        </Elemento>
        <Text style={styles.sectionTitle}>Conta</Text>
        <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/change-password')}>
          <Ionicons name="key-outline" size={20} color={colors.primary} />
          <Text style={styles.actionText}>Alterar senha</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={20} color={colors.onPrimary} />
        <Text style={styles.logoutButtonText}>Sair da conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  error: { ...typography.bodySmall, color: colors.error },
  card: { ...cardStyle, gap: spacing.sm },
  sectionTitle: { ...typography.body, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  label: { ...typography.caption, color: colors.gray, marginTop: spacing.xs },
  value: { ...typography.body, color: colors.text },
  prefRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  actionText: { ...typography.body, color: colors.link, fontWeight: '600' },
  logoutButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  logoutButtonText: { ...typography.button, color: colors.onPrimary },
});
