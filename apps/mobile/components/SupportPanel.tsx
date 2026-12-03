import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Modal } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppTextInput } from '@/components/AppTextInput';
import { contacts, type ContactInviteReceived, type SupportLink } from '@/lib/api';
import { notifyProfileChanged } from '@/lib/profile-events';
import { colors, spacing, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

/** Aba «Apoio»: convites pendentes (aceitar/recusar) e titulares com vínculo ativo (deixar de apoiar). */
export function SupportPanel({ embutido = false, recarga = 0 }: { embutido?: boolean; recarga?: number }) {
  const marca = useMarcaManutencao();
  const [invites, setInvites] = useState<ContactInviteReceived[]>([]);
  const [links, setLinks] = useState<SupportLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState<SupportLink | null>(null);
  const [justification, setJustification] = useState('');
  const [leaveSaving, setLeaveSaving] = useState(false);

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

  useEffect(() => {
    if (recarga > 0) load(true);
  }, [recarga, load]);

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

  function decline(invite: ContactInviteReceived) {
    Alert.alert('Recusar convite', `Recusar o convite de ${invite.user.name}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Recusar',
        style: 'destructive',
        onPress: async () => {
          setAccepting(invite.id);
          try {
            await contacts.declineInvite(invite.id);
            notifyProfileChanged();
            load(true);
          } catch (e) {
            Alert.alert('Não foi possível recusar', e instanceof Error ? e.message : String(e));
          } finally {
            setAccepting(null);
          }
        },
      },
    ]);
  }

  async function confirmLeave() {
    if (!leaving) return;
    setLeaveSaving(true);
    try {
      const result = await contacts.leaveAsContact(leaving.id, justification.trim());
      setLeaving(null);
      Alert.alert('Vínculo encerrado', result.message);
      notifyProfileChanged();
      load(true);
    } catch (e) {
      Alert.alert('Não foi possível encerrar', e instanceof Error ? e.message : String(e));
    } finally {
      setLeaveSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const corpo = (
    <>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Elemento className="elemento" data-maint-id="qmcon1">
        <span className="maint-tag" style={marca.estilo}>qmcon1</span>
      </Elemento>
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
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.flex, accepting === invite.id && styles.buttonDisabled]}
                disabled={accepting === invite.id}
                onPress={() => void accept(invite)}
              >
                <Text style={styles.buttonText}>{accepting === invite.id ? 'Aguarde...' : 'Aceitar'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.buttonOutline, styles.flex, accepting === invite.id && styles.buttonDisabled]}
                disabled={accepting === invite.id}
                onPress={() => decline(invite)}
              >
                <Text style={styles.buttonOutlineText}>Recusar</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Elemento className="elemento" data-maint-id="qmapo2">
        <span className="maint-tag" style={marca.estilo}>qmapo2</span>
      </Elemento>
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
            <TouchableOpacity
              onPress={() => {
                setJustification('');
                setLeaving(link);
              }}
              accessibilityLabel={`Deixar de apoiar ${link.user.name}`}
            >
              <Text style={styles.leaveText}>Deixar</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
      <Modal visible={leaving !== null} transparent animationType="fade" onRequestClose={() => setLeaving(null)}>
        <View style={styles.overlay}>
          <Elemento className="elemento" data-maint-id="jdeix1">
            <span className="maint-tag" style={marca.estilo}>jdeix1</span>
          </Elemento>
          <View style={[styles.card, styles.modal]}>
            <Text style={styles.title}>Deixar de apoiar {leaving?.user.name}</Text>
            <Text style={styles.hint}>Você deixa de receber os alertas desta pessoa. Informe o motivo.</Text>
            <AppTextInput
              style={styles.input}
              placeholder="Motivo (mínimo 5 caracteres)"
              placeholderTextColor={colors.gray}
              value={justification}
              onChangeText={setJustification}
              multiline
              maxLength={500}
            />
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.flex, (leaveSaving || justification.trim().length < 5) && styles.buttonDisabled]}
                disabled={leaveSaving || justification.trim().length < 5}
                onPress={() => void confirmLeave()}
              >
                <Text style={styles.buttonText}>{leaveSaving ? 'Enviando...' : 'Confirmar'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.buttonOutline, styles.flex]} onPress={() => setLeaving(null)}>
                <Text style={styles.buttonOutlineText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );

  if (embutido) return <View style={styles.embutido}>{corpo}</View>;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      {corpo}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  embutido: { gap: spacing.md },
  content: { padding: spacing.lg, gap: spacing.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  section: { ...typography.section, color: colors.primary, marginTop: spacing.sm },
  card: { ...cardStyle, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { ...typography.body, fontWeight: '700', color: colors.text },
  meta: { ...typography.bodySmall, color: colors.gray },
  hint: { ...typography.caption, color: colors.gray },
  empty: { ...typography.bodySmall, color: colors.gray },
  error: { ...typography.bodySmall, color: colors.error },
  button: { ...primaryButtonStyle, marginTop: spacing.sm },
  buttonOutline: {
    marginTop: spacing.sm,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  buttonOutlineText: { ...typography.button, color: colors.error },
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  leaveText: { ...typography.bodySmall, color: colors.error, fontWeight: '700' },
  overlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: spacing.lg },
  modal: { padding: spacing.lg },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    color: colors.text,
    textAlignVertical: 'top',
    marginTop: spacing.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.button, color: colors.onPrimary },
});
