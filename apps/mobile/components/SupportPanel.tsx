import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { contacts, type ContactInviteReceived, type SupportLink } from '@/lib/api';
import { notifyProfileChanged } from '@/lib/profile-events';
import { colors, spacing, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';

/** Aba «Quem eu apoio»: convites pendentes e titulares com vínculo ativo. */
export function SupportPanel() {
  const [invites, setInvites] = useState<ContactInviteReceived[]>([]);
  const [links, setLinks] = useState<SupportLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback((background = false) => {
    if (background) setRefreshing(true);
    setError('');
    Promise.all([contacts.listMyInvites(), contacts.listMySupportLinks()])
      .then(([nextInvites, nextLinks]) => {
        setInvites(nextInvites);
        setLinks(nextLinks);
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load]),
  );

  async function accept(invite: ContactInviteReceived) {
    setAccepting(invite.id);
    try {
      const result = await contacts.acceptInvite(invite.id);
      Alert.alert('Convite aceito', result.message);
      notifyProfileChanged();
      load(true);
    } catch (e) {
      Alert.alert('Não foi possível aceitar', e instanceof Error ? e.message : String(e));
    } finally {
      setAccepting(null);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.section}>Convites</Text>
      {invites.length === 0 ? (
        <Text style={styles.empty}>Nenhum convite pendente.</Text>
      ) : (
        invites.map((invite) => (
          <View key={invite.id} style={styles.card}>
            <Text style={styles.title}>{invite.user.name}</Text>
            <Text style={styles.meta}>
              {invite.user.city ? `${invite.user.city} · ` : ''}
              convidou você em {new Date(invite.invitedAt).toLocaleDateString('pt-BR')}
            </Text>
            <Text style={styles.hint}>Ao aceitar, você passa a receber os alertas de emergência desta pessoa.</Text>
            <TouchableOpacity
              style={[styles.button, accepting === invite.id && styles.buttonDisabled]}
              disabled={accepting === invite.id}
              onPress={() => void accept(invite)}
            >
              <Text style={styles.buttonText}>{accepting === invite.id ? 'Aceitando...' : 'Aceitar'}</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <Text style={styles.section}>Quem eu apoio</Text>
      {links.length === 0 ? (
        <Text style={styles.empty}>Você ainda não é contato de ninguém.</Text>
      ) : (
        links.map((link) => (
          <View key={link.id} style={[styles.card, styles.row]}>
            <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{link.user.name}</Text>
              <Text style={styles.meta}>Você recebe os alertas desta pessoa.</Text>
            </View>
          </View>
        ))
      )}
      <Text style={styles.footer}>Para deixar de ser contato, use Configurações › Papel de contato.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  section: { ...typography.section, color: colors.primary, marginTop: spacing.sm },
  card: { ...cardStyle, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { ...typography.body, fontWeight: '700', color: colors.text },
  meta: { ...typography.bodySmall, color: colors.gray },
  hint: { ...typography.caption, color: colors.gray },
  empty: { ...typography.bodySmall, color: colors.gray },
  footer: { ...typography.caption, color: colors.gray, marginTop: spacing.md },
  error: { ...typography.bodySmall, color: colors.error },
  button: { ...primaryButtonStyle, marginTop: spacing.sm },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.button, color: colors.onPrimary },
});
