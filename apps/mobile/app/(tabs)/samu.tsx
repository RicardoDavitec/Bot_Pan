import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CommunicationDesk } from '@/components/CommunicationDesk';
import { SamuCruActions } from '@/components/SamuCruActions';
import { samuSos, type SosPatientOption } from '@/lib/api';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { cardStyle, colors, spacing, typography } from '@/lib/theme';

function optionLabel(option: SosPatientOption): string {
  return option.self ? 'Para mim' : `Para ${option.name}`;
}

/** Aba 192 — intercambio SAMU (SOS / chat / PSTN) quando integracao ativa. */
export default function SamuInterchangeScreen() {
  const caps = useSamuCapabilities();
  const active = caps.integrationEnabled;
  const [patients, setPatients] = useState<SosPatientOption[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      samuSos
        .patients()
        .then((list) => {
          setPatients(list);
          setSelectedId((prev) =>
            prev && list.some((p) => p.id === prev) ? prev : (list.find((p) => p.self) ?? list[0])?.id ?? null,
          );
        })
        .catch(() => {
          setPatients([]);
          setSelectedId(null);
        });
    }, []),
  );

  const selected = patients.find((p) => p.id === selectedId);
  const needsChoice = patients.length > 1;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 72}
    >
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      <Text style={styles.title}>Chat</Text>
      <Text style={styles.subtitle}>Sala do pedido aberto, polícia e central SAMU.</Text>
      <CommunicationDesk />
      {active && needsChoice ? (
        <View style={styles.card} testID="samu-sos-patient-choice">
          <Text style={styles.cardTitle}>Pedido de socorro</Text>
          {patients.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.option, selectedId === option.id && styles.optionSelected]}
              onPress={() => setSelectedId(option.id)}
            >
              <Text style={styles.optionText}>{optionLabel(option)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
      {active ? (
        <SamuCruActions
          variant="panel"
          patientBotPanUserId={selected?.id}
          title={
            needsChoice && selected
              ? `CHAT- Central SAMU (192) · ${optionLabel(selected)}`
              : undefined
          }
        />
      ) : (
        <View style={styles.offCard}>
          <Text style={styles.offText}>CHAT- Central SAMU (192) indisponível no momento.</Text>
        </View>
      )}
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
  card: { ...cardStyle, gap: spacing.sm, marginBottom: spacing.md },
  cardTitle: { ...typography.body, fontWeight: '700', color: colors.text },
  option: {
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: 'rgba(0, 91, 187, 0.08)' },
  optionText: { ...typography.bodySmall, color: colors.text },
});
