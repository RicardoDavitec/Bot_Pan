import { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import * as Location from 'expo-location';
import { colors, spacing, radius, typography } from '@/lib/theme';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { hasAnySamuCruAction, isSamuFeatureOn } from '@/lib/samu-capabilities';
import { api } from '@/lib/api';
import { getSamuCruAttendanceId, setSamuCruAttendanceId } from '@/lib/samu-cru-session';
import { buildSamuPstnHref } from '@/lib/samu-pstn';

type ChatMsg = {
  id: string;
  body: string;
  createdAt: string;
  authorKind: string;
  authorLabel: string;
};

type Props = {
  hidden?: boolean;
};

/** I4.P3 — zero botoes se mestre/flags off. Nao substitui tel: dos contatos. */
export function SamuCruActions({ hidden = false }: Props) {
  const caps = useSamuCapabilities();
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(Boolean(getSamuCruAttendanceId()));
  const [attendanceId, setAttendanceId] = useState<string | null>(getSamuCruAttendanceId());
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [body, setBody] = useState('');

  useEffect(() => {
    if (!chatOpen || !attendanceId || !isSamuFeatureOn(caps, 'chat')) return;
    const load = () =>
      void api<ChatMsg[]>(`/integrations/samu/chat?attendanceId=${encodeURIComponent(attendanceId)}`)
        .then(setMessages)
        .catch(() => undefined);
    void load();
    const id = setInterval(load, 4000);
    return () => clearInterval(id);
  }, [attendanceId, caps, chatOpen]);

  if (hidden || !hasAnySamuCruAction(caps)) return null;

  const pstn = caps.emergencyPstn || '192';

  async function requestSos() {
    setBusy(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('GPS', 'Permita o GPS para pedir socorro.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const result = await api<{ attendanceId: string; protocolCode: string }>('/integrations/samu/sos', {
        method: 'POST',
        body: JSON.stringify({ latitude: loc.coords.latitude, longitude: loc.coords.longitude }),
      });
      setSamuCruAttendanceId(result.attendanceId);
      setAttendanceId(result.attendanceId);
      setChatOpen(true);
      Alert.alert('Socorro', `Protocolo ${result.protocolCode}`);
    } catch (err) {
      Alert.alert('Socorro', err instanceof Error ? err.message : 'Falha no pedido');
    } finally {
      setBusy(false);
    }
  }

  async function sendChat() {
    if (!attendanceId || !body.trim()) return;
    await api('/integrations/samu/chat', {
      method: 'POST',
      body: JSON.stringify({ attendanceId, body: body.trim() }),
    });
    setBody('');
    const list = await api<ChatMsg[]>(
      `/integrations/samu/chat?attendanceId=${encodeURIComponent(attendanceId)}`,
    );
    setMessages(list);
  }

  return (
    <View style={styles.card} testID="samu-cru-actions">
      <Text style={styles.title}>SAMU CRU</Text>
      {isSamuFeatureOn(caps, 'sos') ? (
        <TouchableOpacity
          style={[styles.btn, styles.sos]}
          testID="samu-action-sos"
          disabled={busy}
          onPress={() => void requestSos()}
        >
          <Text style={styles.btnText}>{busy ? 'Enviando…' : 'Pedir socorro SAMU'}</Text>
        </TouchableOpacity>
      ) : null}
      {isSamuFeatureOn(caps, 'chat') ? (
        <TouchableOpacity
          style={[styles.btn, styles.chat]}
          testID="samu-action-chat"
          onPress={() => setChatOpen((open) => !open)}
        >
          <Text style={styles.btnText}>Chat com a CRU</Text>
        </TouchableOpacity>
      ) : null}
      {isSamuFeatureOn(caps, 'call192') ? (
        <TouchableOpacity
          style={[styles.btn, styles.call]}
          testID="samu-action-192"
          onPress={() => void Linking.openURL(buildSamuPstnHref(pstn))}
        >
          <Text style={styles.btnText}>Ligar {pstn}</Text>
        </TouchableOpacity>
      ) : null}
      {chatOpen && isSamuFeatureOn(caps, 'chat') ? (
        <View style={styles.chatBox}>
          {!attendanceId ? (
            <Text style={styles.hint}>Peca socorro primeiro para abrir o chat da CRU.</Text>
          ) : (
            <>
              <ScrollView style={styles.list}>
                {messages.map((m) => (
                  <View key={m.id} style={styles.msg}>
                    <Text style={styles.stamp}>
                      {m.authorKind} · {m.authorLabel}
                    </Text>
                    <Text style={styles.body}>{m.body}</Text>
                  </View>
                ))}
              </ScrollView>
              <View style={styles.row}>
                <TextInput
                  style={styles.input}
                  value={body}
                  onChangeText={setBody}
                  placeholder="Mensagem para a CRU"
                  placeholderTextColor={colors.gray}
                />
                <TouchableOpacity style={[styles.btn, styles.chat, styles.send]} onPress={() => void sendChat()}>
                  <Text style={styles.btnText}>OK</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 360,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    gap: spacing.sm,
  },
  title: {
    ...typography.label,
    color: colors.gray,
    marginBottom: spacing.xs,
  },
  btn: {
    minHeight: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  sos: { backgroundColor: colors.panic },
  chat: { backgroundColor: colors.primary },
  call: { backgroundColor: colors.success },
  btnText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  chatBox: { gap: spacing.xs },
  hint: { ...typography.label, color: colors.gray },
  list: { maxHeight: 160 },
  msg: { marginBottom: spacing.xs },
  stamp: { fontSize: 11, color: colors.gray },
  body: { color: colors.text },
  row: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  input: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    color: colors.text,
  },
  send: { paddingHorizontal: spacing.sm },
});
