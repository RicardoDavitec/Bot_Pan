import { Alert, Linking, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { colors, spacing, radius, typography } from '@/lib/theme';
import { useSamuCapabilities } from '@/lib/use-samu-capabilities';
import { hasAnySamuCruAction, isSamuFeatureOn } from '@/lib/samu-capabilities';

const SOS_CHAT_HINT =
  'A CRU autorizou este recurso. O envio do pedido e do chat entra na proxima etapa da integracao.';

type Props = {
  hidden?: boolean;
};

/** I2.P2 — zero botoes se mestre/flags off. Nao substitui tel: dos contatos. */
export function SamuCruActions({ hidden = false }: Props) {
  const caps = useSamuCapabilities();
  if (hidden || !hasAnySamuCruAction(caps)) return null;

  const pstn = caps.emergencyPstn || '192';

  return (
    <View style={styles.card} testID="samu-cru-actions">
      <Text style={styles.title}>SAMU CRU</Text>
      {isSamuFeatureOn(caps, 'sos') ? (
        <TouchableOpacity
          style={[styles.btn, styles.sos]}
          testID="samu-action-sos"
          onPress={() => Alert.alert('Pedido de socorro', SOS_CHAT_HINT)}
        >
          <Text style={styles.btnText}>Pedir socorro SAMU</Text>
        </TouchableOpacity>
      ) : null}
      {isSamuFeatureOn(caps, 'chat') ? (
        <TouchableOpacity
          style={[styles.btn, styles.chat]}
          testID="samu-action-chat"
          onPress={() => Alert.alert('Chat CRU', SOS_CHAT_HINT)}
        >
          <Text style={styles.btnText}>Chat com a CRU</Text>
        </TouchableOpacity>
      ) : null}
      {isSamuFeatureOn(caps, 'call192') ? (
        <TouchableOpacity
          style={[styles.btn, styles.call]}
          testID="samu-action-192"
          onPress={() => void Linking.openURL(`tel:${pstn}`)}
        >
          <Text style={styles.btnText}>Ligar {pstn}</Text>
        </TouchableOpacity>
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
});
