import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import * as Location from 'expo-location';
import { AppTextInput } from '@/components/AppTextInput';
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
  /** Ocultar em modo camuflado na aba principal. */
  hidden?: boolean;
  /** `panel` = aba 192; `inline` legado (nao usar na home). */
  variant?: 'panel' | 'inline';
  /** CO2 — titular quando solicitante é cuidador. */
  patientBotPanUserId?: string;
  /** Força tipo de evento no SOS (ex.: saúde pelo cuidador). */
  sosEventType?: 'PANIC' | 'HEALTH';
  /** Título customizado (modo cuidador). */
  title?: string;
};

/**
 * Integracao SAMU CRU (I4/I5) — separada do fluxo Safe Vida (panico/saude na aba principal).
 */
export function SamuCruActions({
  hidden = false,
  variant = 'panel',
  patientBotPanUserId,
  sosEventType,
  title = 'CHAT- Central SAMU (192)',
}: Props) {
  const caps = useSamuCapabilities();
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [attendanceId, setAttendanceId] = useState<string | null>(getSamuCruAttendanceId());
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [body, setBody] = useState('');
  const chatInputRef = useRef<TextInput>(null);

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

  useEffect(() => {
    if (!chatOpen) return;
    const delay = Platform.OS === 'android' ? 150 : 50;
    const t = setTimeout(() => chatInputRef.current?.focus(), delay);
    return () => clearTimeout(t);
  }, [chatOpen]);

  if (hidden) return null;
  if (variant === 'inline' && !hasAnySamuCruAction(caps)) return null;
  if (variant === 'panel' && !caps.integrationEnabled) return null;

  const pstn = caps.emergencyPstn || '192';
  const sosDone = Boolean(attendanceId);
  const chatAllowed = sosDone && isSamuFeatureOn(caps, 'chat');

  async function requestSos() {
    setBusy(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('GPS', 'Permita o GPS para pedir socorro ao SAMU.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const result = await api<{ attendanceId: string; protocolCode: string }>('/integrations/samu/sos', {
        method: 'POST',
        body: JSON.stringify({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          ...(sosEventType ? { eventType: sosEventType } : {}),
          ...(patientBotPanUserId ? { patientBotPanUserId } : {}),
        }),
      });
      setSamuCruAttendanceId(result.attendanceId);
      setAttendanceId(result.attendanceId);
      setChatOpen(false);
      Alert.alert('SAMU', `Pedido registrado. Protocolo ${result.protocolCode}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha no pedido';
      Alert.alert('Socorro SAMU', msg);
    } finally {
      setBusy(false);
    }
  }

  async function sendChat() {
    if (!attendanceId || !body.trim()) return;
    try {
      await api('/integrations/samu/chat', {
        method: 'POST',
        body: JSON.stringify({ attendanceId, body: body.trim() }),
      });
      setBody('');
      const list = await api<ChatMsg[]>(
        `/integrations/samu/chat?attendanceId=${encodeURIComponent(attendanceId)}`,
      );
      setMessages(list);
    } catch (err) {
      Alert.alert('Chat', err instanceof Error ? err.message : 'Falha ao enviar');
    }
  }

  return (
    <View style={styles.card} testID="samu-cru-actions">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.hint}>
        Complemento ao Safe Vida. Use a aba principal para alertar sua rede de contatos.
      </Text>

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

      {isSamuFeatureOn(caps, 'call192') ? (
        <TouchableOpacity
          style={[styles.btn, styles.call]}
          testID="samu-action-192"
          onPress={() => void Linking.openURL(buildSamuPstnHref(pstn))}
        >
          <Text style={styles.btnText}>🚑 Ligar {pstn} · SAMU</Text>
        </TouchableOpacity>
      ) : null}

      {chatAllowed ? (
        <TouchableOpacity
          style={[styles.btn, styles.chat]}
          testID="samu-action-chat-interactive"
          onPress={() => setChatOpen((open) => !open)}
        >
          <Text style={styles.btnText}>{chatOpen ? 'Fechar chat interativo' : 'Chat interativo'}</Text>
        </TouchableOpacity>
      ) : null}

      {chatOpen && chatAllowed ? (
        <View style={styles.chatBox}>
          <Text style={styles.chatSubtitle}>
            Mensagens para o agente SAMU (CRU). Convidados e operador Safe Vida seguem pelo fluxo de
            alerta VitaGuard.
          </Text>
          <ScrollView
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
          >
            {messages.length === 0 ? (
              <Text style={styles.hint}>Nenhuma mensagem ainda. Escreva abaixo.</Text>
            ) : (
              messages.map((m) => (
                <View key={m.id} style={styles.msg}>
                  <Text style={styles.stamp}>
                    {m.authorKind} · {m.authorLabel}
                  </Text>
                  <Text style={styles.body}>{m.body}</Text>
                </View>
              ))
            )}
          </ScrollView>
          <View style={styles.row}>
            <AppTextInput
              ref={chatInputRef}
              style={styles.input}
              value={body}
              onChangeText={setBody}
              placeholder="Chat com agente SAMU"
              placeholderTextColor={colors.gray}
              editable
              autoCorrect
              returnKeyType="send"
              onSubmitEditing={() => void sendChat()}
            />
            <TouchableOpacity style={[styles.btn, styles.chat, styles.send]} onPress={() => void sendChat()}>
              <Text style={styles.btnText}>Enviar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    gap: spacing.sm,
  },
  title: {
    ...typography.section,
    color: colors.text,
  },
  hint: {
    ...typography.bodySmall,
    color: colors.gray,
  },
  chatSubtitle: {
    ...typography.caption,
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
  chatBox: { gap: spacing.xs, marginTop: spacing.xs },
  list: { maxHeight: 200 },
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
