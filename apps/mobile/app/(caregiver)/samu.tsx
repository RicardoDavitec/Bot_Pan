import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CommunicationDesk } from '@/components/CommunicationDesk';
import { SamuCruActions } from '@/components/SamuCruActions';
import { CaregiverTriggerAlert } from '@/components/CaregiverTriggerAlert';
import { caregivers, type CaregiverHealthUser } from '@/lib/api';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

/** CO2.P3 — SOS saúde + chat CRU para titular vinculado. */
export default function CaregiverSamuScreen() {
  const marca = useMarcaManutencao();
  const caps = useSamuCapabilities();
  const [healthUsers, setHealthUsers] = useState<CaregiverHealthUser[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      caregivers
        .me()
        .then((profile) => {
          const list = profile.healthUsers.filter((u) => u.active);
          setHealthUsers(list);
          setSelectedId((prev) => prev ?? list[0]?.id ?? null);
        })
        .catch(() => {
          setHealthUsers([]);
          setSelectedId(null);
        });
    }, []),
  );

  const selected = healthUsers.find((u) => u.id === selectedId);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 72}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Elemento className="elemento elemento-painel" data-maint-id="pcusa1">
          <span className="maint-tag" style={marca.estilo}>pcusa1</span>
        </Elemento>
        <Text style={styles.title}>Chat</Text>
        <Text style={styles.subtitle}>
          Pedido de socorro em nome do titular vinculado: alerta de saúde ou pânico (conforme o perfil do titular) e chat com a central.
        </Text>
        <CommunicationDesk />

        {!caps.integrationEnabled ? (
          <View style={styles.offCard}>
            <Text style={styles.offText}>Integração SAMU indisponível.</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmcsa1">
            <span className="maint-tag" style={marca.estilo}>qmcsa1</span>
          </Elemento>
          <Text style={styles.cardTitle}>Titular (paciente)</Text>
          {healthUsers.length === 0 ? (
            <Text style={styles.muted}>Vincule um titular HEALTH na administração ou em Titulares.</Text>
          ) : (
            healthUsers.map((user) => (
              <TouchableOpacity
                key={user.id}
                style={[styles.option, selectedId === user.id && styles.optionSelected]}
                onPress={() => setSelectedId(user.id)}
              >
                <Text style={styles.optionText}>{user.name}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {selected ? <CaregiverTriggerAlert titular={selected} /> : null}

        {selected ? (
          <SamuCruActions
            variant="panel"
            patientBotPanUserId={selected.id}
            sosEventType="HEALTH"
            title={`CHAT- Central SAMU (192) · ${selected.name}`}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2, gap: spacing.md },
  title: { ...typography.section, fontSize: 22, color: colors.text },
  subtitle: { ...typography.bodySmall, color: colors.gray },
  offCard: { ...cardStyle, marginBottom: spacing.sm },
  offText: { ...typography.bodySmall, color: colors.gray },
  card: { ...cardStyle, gap: spacing.sm },
  cardTitle: { ...typography.body, fontWeight: '700', color: colors.text },
  muted: { ...typography.bodySmall, color: colors.gray },
  option: {
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionSelected: { borderColor: colors.primary, backgroundColor: 'rgba(0, 91, 187, 0.08)' },
  optionText: { ...typography.bodySmall, color: colors.text },
});
