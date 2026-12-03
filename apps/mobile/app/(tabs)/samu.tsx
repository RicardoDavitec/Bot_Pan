import { useCallback, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CommunicationDesk } from '@/components/CommunicationDesk';
import { SamuCruActions } from '@/components/SamuCruActions';
import { samuSos, type SosPatientOption } from '@/lib/api';
import {
  fetchCoverageCapabilities,
  readCachedCoverage,
  type CoverageCapabilitiesResponse,
} from '@/lib/coverage-capabilities';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { cardStyle, colors, spacing, typography } from '@/lib/theme';
import { AjudaIcone } from '@/components/AjudaIcone';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

function optionLabel(option: SosPatientOption): string {
  return option.self ? 'Para mim' : `Para ${option.name}`;
}

/**
 * Aba Chat — dois níveis:
 * 1) Sala VitaGuard ↔ Portal WEB do Pânico (coverage.chat, ≥ N2)
 * 2) Central SAMU / Portal WEB SAMU (coverage.samu, N4 ∩ integração)
 */
export default function SamuInterchangeScreen() {
  const marca = useMarcaManutencao();
  const samuCaps = useSamuCapabilities();
  const [coverage, setCoverage] = useState<CoverageCapabilitiesResponse | null>(null);
  const [patients, setPatients] = useState<SosPatientOption[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void readCachedCoverage().then((cached) => {
      if (!cancelled) setCoverage(cached);
    });
    void fetchCoverageCapabilities().then((fresh) => {
      if (!cancelled) setCoverage(fresh);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const showPanicChat = coverage ? coverage.capabilities.chat : true;
  const showSamu = coverage ? coverage.capabilities.samu : false;

  useFocusEffect(
    useCallback(() => {
      if (!showSamu) {
        setPatients([]);
        setSelectedId(null);
        return;
      }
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
    }, [showSamu]),
  );

  const selected = patients.find((p) => p.id === selectedId);
  const needsChoice = patients.length > 1;
  const samuActive = showSamu && samuCaps.integrationEnabled;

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
      <Elemento className="elemento elemento-painel" data-maint-id="pmobs1">
        <span className="maint-tag" style={marca.estilo}>pmobs1</span>
      </Elemento>
      <Text style={styles.title}>Chat</Text>
      <AjudaIcone id="titular-chat" capability="chat" />
      <Text style={styles.subtitle}>
        {showPanicChat && showSamu
          ? 'Sala do pedido (Portal Pânico), polícia e central SAMU.'
          : showPanicChat
            ? 'Sala do pedido com o Portal WEB do Pânico e polícia.'
            : 'Central SAMU (Portal WEB SAMU).'}
      </Text>
      {showPanicChat ? <CommunicationDesk /> : null}
      {samuActive && needsChoice ? (
        <View style={styles.card} testID="samu-sos-patient-choice">
          <Elemento className="elemento" data-maint-id="qmsoc1">
            <span className="maint-tag" style={marca.estilo}>qmsoc1</span>
          </Elemento>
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
      {samuActive ? (
        <SamuCruActions
          variant="panel"
          patientBotPanUserId={selected?.id}
          title={
            needsChoice && selected
              ? `CHAT — Central SAMU (192) · ${optionLabel(selected)}`
              : undefined
          }
        />
      ) : (
        <View style={styles.offCard}>
          <Text style={styles.offText}>CHAT — Central SAMU (192) indisponível no momento.</Text>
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
