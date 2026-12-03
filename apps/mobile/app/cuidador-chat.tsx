import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { AppTextInput } from '@/components/AppTextInput';
import { caregivers } from '@/lib/api';
import { colors, spacing, radius, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type Message = { id: string; body: string; authorUserId: string; authorName: string; createdAt: string };

export default function CuidadorChatScreen() {
  const marca = useMarcaManutencao();
  const params = useLocalSearchParams<{ caregiverUserId?: string; titularUserId?: string; name?: string }>();
  const caregiverUserId = params.caregiverUserId ?? '';
  const titularUserId = params.titularUserId || undefined;
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!caregiverUserId) {
      setError('Cuidador não informado');
      setLoading(false);
      return;
    }
    setError('');
    caregivers
      .listDirectMessages(caregiverUserId, titularUserId)
      .then((result) => setMessages(result.messages))
      .catch((err) => setError(err instanceof Error ? err.message : 'Falha ao abrir o chat'))
      .finally(() => setLoading(false));
  }, [caregiverUserId, titularUserId]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  async function send() {
    const text = body.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const created = await caregivers.sendDirectMessage({ caregiverUserId, titularUserId, body: text });
      setMessages((current) => [...current, created]);
      setBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar');
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 72}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Elemento className="elemento elemento-painel" data-maint-id="pchcm1">
          <span className="maint-tag" style={marca.estilo}>pchcm1</span>
        </Elemento>
        <Text style={styles.title}>{params.name || 'Chat com cuidador'}</Text>
        <Text style={styles.hint}>Conversa direta. O atendimento SAMU continua no chamado de emergência.</Text>
        {loading ? <ActivityIndicator color={colors.primary} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {messages.map((message) => (
          <View key={message.id} style={styles.bubble}>
            <Text style={styles.author}>{message.authorName}</Text>
            <Text style={styles.body}>{message.body}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.row}>
        <AppTextInput
          style={styles.input}
          value={body}
          onChangeText={setBody}
          placeholder="Escreva uma mensagem"
          placeholderTextColor={colors.gray}
        />
        <TouchableOpacity style={styles.send} onPress={() => void send()} disabled={sending}>
          <Text style={styles.sendText}>{sending ? '...' : 'Enviar'}</Text>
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
  bubble: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    gap: 2,
  },
  author: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  body: { ...typography.body, color: colors.text },
  row: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, alignItems: 'center' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.text,
  },
  send: { backgroundColor: colors.primary, borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  sendText: { ...typography.button, color: colors.onPrimary },
});
