import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';

/**
 * Modo emergência assistencial (MVP local).
 * Dados clínicos completos dependem de API/perfil — ver docs/05-gestao-projeto/geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md
 */
export default function EmergencyScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Ionicons name="medkit" size={40} color={colors.onPrimary} />
        <Text style={styles.heroTitle}>Emergência assistencial</Text>
        <Text style={styles.heroSub}>
          Acompanhamento clínico e status do caso. O botão de pânico continua disponível no separador
          &quot;Pânico&quot; ou &quot;Pedidos&quot; (modo discreto).
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Resumo (local)</Text>
        <Text style={styles.rowLabel}>Paciente</Text>
        <Text style={styles.rowValue}>Conectado à sua conta neste dispositivo</Text>
        <Text style={styles.rowLabel}>Risco</Text>
        <Text style={styles.rowValue}>Definido pela equipe quando o cadastro assistido existir</Text>
        <Text style={styles.rowLabel}>Status</Text>
        <Text style={styles.rowValue}>Use histórico e alertas para acompanhar eventos recentes</Text>
      </View>

      <TouchableOpacity
        style={styles.primaryBtn}
        onPress={() => router.push('/(tabs)/history')}
        accessibilityRole="button"
        accessibilityLabel="Ver histórico de envios"
      >
        <Ionicons name="document-text-outline" size={22} color={colors.onPrimary} style={{ marginRight: 10 }} />
        <Text style={styles.primaryBtnText}>Ver histórico de envios</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryBtn}
        onPress={() => router.push('/(tabs)/contacts')}
        accessibilityRole="button"
      >
        <Ionicons name="people" size={22} color={colors.primary} style={{ marginRight: 10 }} />
        <Text style={styles.secondaryBtnText}>Contatos prioritários</Text>
      </TouchableOpacity>

      <Text style={styles.footnote}>
        Próxima evolução: integrar dados do backend (caso assistencial, risco, leituras) conforme o contrato da API.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  heroTitle: {
    ...typography.title,
    color: colors.onPrimary,
    marginTop: spacing.md,
    fontSize: 22,
  },
  heroSub: {
    ...typography.body,
    color: 'rgba(255,255,255,0.92)',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  card: { ...cardStyle, marginBottom: spacing.lg },
  cardTitle: {
    ...typography.section,
    color: colors.text,
    marginBottom: spacing.md,
    fontWeight: '700',
  },
  rowLabel: { fontSize: 12, color: colors.gray, fontWeight: '600', marginTop: spacing.sm },
  rowValue: { fontSize: 15, color: colors.text, marginTop: 4 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  primaryBtnText: { color: colors.onPrimary, fontWeight: '700', fontSize: 16 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  secondaryBtnText: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  footnote: { fontSize: 12, color: colors.gray, lineHeight: 18 },
});
