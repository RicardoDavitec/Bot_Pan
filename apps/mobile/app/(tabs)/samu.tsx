import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SamuCruActions } from '@/components/SamuCruActions';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { colors, spacing, typography } from '@/lib/theme';

/** Aba 192 — intercambio SAMU (SOS / chat / PSTN) quando integracao ativa. */
export default function SamuInterchangeScreen() {
  const caps = useSamuCapabilities();
  const active = caps.integrationEnabled;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      <Text style={styles.title}>SAMU · 192</Text>
      <Text style={styles.subtitle}>
        Canal opcional com a Central de Regulacao de Urgencias quando a integracao esta ativa no servidor.
        O pedido de socorro Safe Vida (VitaGuard) continua na aba principal.
      </Text>
      {!active ? (
        <View style={styles.offCard}>
          <Text style={styles.offText}>Integracao SAMU indisponivel (fail-closed). Tente mais tarde.</Text>
        </View>
      ) : null}
      <SamuCruActions variant="panel" />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { ...typography.section, fontSize: 22, color: colors.text, marginBottom: spacing.xs },
  subtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.lg },
  offCard: {
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardBg,
    marginBottom: spacing.md,
  },
  offText: { ...typography.bodySmall, color: colors.gray },
});
