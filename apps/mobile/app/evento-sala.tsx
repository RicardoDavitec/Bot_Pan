import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTextInput } from '@/components/AppTextInput';
import { panicEvents, type ApiError } from '@/lib/api';
import { CAMOUFLAGE_CHAT_OPT_IN_COPY } from '@/lib/coverage-capabilities';
import { colors, spacing, radius, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type Message = {
  id: string;
  body: string;
  authorUserId: string | null;
  authorRole: string;
  authorName: string;
};

const ROLE_LABEL: Record<string, string> = {
  TITULAR: 'Titular',
  CONTACT: 'Contato',
  CAREGIVER: 'Cuidador',
  OPERATOR: 'Operador',
  SAMU: 'SAMU',
};

export default function EventRoomScreen() {
  const marca = useMarcaManutencao();
  const params = useLocalSearchParams<{ id?: string }>();
  const eventId = params.id ?? '';
  const [messages, setMessages] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<{ userId: string; name: string; role: string; privateOk?: boolean }[]>([]);
  const [selfUserId, setSelfUserId] = useState('');
  const [peerUserId, setPeerUserId] = useState('');
  const [writable, setWritable] = useState(false);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [needCamouflageOptIn, setNeedCamouflageOptIn] = useState(false);
  const [optingIn, setOptingIn] = useState(false);

  const load = useCallback(async () => {
    if (!eventId) return;
    const data = peerUserId
      ? await panicEvents.roomPair(eventId, peerUserId)
      : await panicEvents.room(eventId);
    setMessages(data.messages);
    setWritable(data.writable);
    setSelfUserId(data.selfUserId);
    setNeedCamouflageOptIn(false);
    if ('participants' in data && data.participants) setParticipants(data.participants);
  }, [eventId, peerUserId]);

  useEffect(() => {
    let stop = false;
    const tick = () => {
      load()
        .then(() => {
          if (!stop) setError('');
        })
        .catch((err: unknown) => {
          if (stop) return;
          const apiErr = err as ApiError;
          if (
            apiErr?.code === 'CAMOUFLAGE_CHAT_OPT_IN_REQUIRED' ||
            /camuflad/i.test(apiErr?.message ?? '')
          ) {
            setNeedCamouflageOptIn(true);
            setError(CAMOUFLAGE_CHAT_OPT_IN_COPY);
            return;
          }
          setError(err instanceof Error ? err.message : 'Falha ao abrir a sala');
        })
        .finally(() => {
          if (!stop) setLoading(false);
        });
    };
    tick();
    const timer = setInterval(tick, 4000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [load]);

  async function acknowledgeCamouflageChat() {
    if (!eventId) return;
    setOptingIn(true);
    try {
      await panicEvents.optInCamouflageChat(eventId, true);
      setNeedCamouflageOptIn(false);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível liberar o chat');
    } finally {
      setOptingIn(false);
    }
  }

  async function send() {
    const text = body.trim();
    if (!text || !writable) return;
    try {
      if (peerUserId) await panicEvents.postRoomPair(eventId, peerUserId, text);
      else await panicEvents.postRoom(eventId, text);
      setBody('');
      await load();
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      if (apiErr?.code === 'CAMOUFLAGE_CHAT_OPT_IN_REQUIRED') {
        setNeedCamouflageOptIn(true);
        setError(CAMOUFLAGE_CHAT_OPT_IN_COPY);
        return;
      }
      setError(err instanceof Error ? err.message : 'Falha ao enviar');
    }
  }

  const others = participants.filter((item) => item.userId !== selfUserId && item.privateOk !== false);
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 72}
    >
      <Elemento className="elemento elemento-painel" data-maint-id="psala1">
        <span className="maint-tag" style={marca.estilo}>psala1</span>
      </Elemento>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.title}>{peerUserId ? 'Conversa entre duas pessoas' : 'Sala do socorro'}</Text>
        <Text style={styles.hint}>
          {writable ? 'Atualiza sozinha enquanto o evento estiver aberto.' : 'Evento encerrado. Somente leitura.'}
        </Text>
        {loading ? <ActivityIndicator color={colors.primary} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {needCamouflageOptIn ? (
          <TouchableOpacity
            style={styles.send}
            disabled={optingIn}
            onPress={() => void acknowledgeCamouflageChat()}
          >
            <Text style={styles.sendText}>
              {optingIn ? 'Liberando…' : 'Entendi o risco — participar do chat'}
            </Text>
          </TouchableOpacity>
        ) : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.peers}>
          <TouchableOpacity style={[styles.chip, !peerUserId && styles.chipOn]} onPress={() => setPeerUserId('')}>
            <Text style={styles.chipText}>Sala comum</Text>
          </TouchableOpacity>
          {others.map((item) => (
            <TouchableOpacity
              key={item.userId}
              style={[styles.chip, peerUserId === item.userId && styles.chipOn]}
              onPress={() => setPeerUserId(item.userId)}
            >
              <Text style={styles.chipText}>
                {item.name} ({ROLE_LABEL[item.role] ?? item.role})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {messages.map((message) => (
          <View key={message.id} style={styles.bubble}>
            <Text style={styles.author}>
              {message.authorName} · {ROLE_LABEL[message.authorRole] ?? message.authorRole}
            </Text>
            <Text style={styles.body}>{message.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.row, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <AppTextInput
          style={styles.input}
          value={body}
          editable={writable}
          onChangeText={setBody}
          placeholder={writable ? 'Escreva uma mensagem' : 'Sala fechada'}
          placeholderTextColor={colors.gray}
        />
        <TouchableOpacity style={styles.send} onPress={() => void send()} disabled={!writable}>
          <Text style={styles.sendText}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  title: { ...typography.section, color: colors.text },
  hint: { ...typography.bodySmall, color: colors.gray },
  error: { ...typography.bodySmall, color: colors.error },
  peers: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: spacing.sm },
  chipOn: { backgroundColor: colors.primary },
  chipText: { ...typography.caption, color: colors.text },
  bubble: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: spacing.sm },
  author: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  body: { ...typography.body, color: colors.text },
  row: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: spacing.sm, color: colors.text },
  send: { backgroundColor: colors.primary, borderRadius: radius.sm, padding: spacing.sm },
  sendText: { ...typography.button, color: colors.onPrimary },
});
