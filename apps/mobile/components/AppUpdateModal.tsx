import { Modal, View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { LatestAppRelease } from '@/lib/app-update';
import { getAppDownloadUrl } from '@/lib/app-update';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type Props = {
  visible: boolean;
  latest: LatestAppRelease;
  localBuildNumber: number;
  /** Build abaixo do `minSupportedBuild`: sem «Agora nao». */
  required?: boolean;
  onDismiss: () => void;
};

export function AppUpdateModal({ visible, latest, localBuildNumber, required, onDismiss }: Props) {
  const marca = useMarcaManutencao();
  async function openDownloadPage() {
    const url = getAppDownloadUrl();
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={required ? () => undefined : onDismiss}>
      <View style={styles.backdrop}>
        <Elemento className="elemento" data-maint-id="jatua1">
          <span className="maint-tag" style={marca.estilo}>jatua1</span>
        </Elemento>
        <View style={styles.card}>
          <View style={styles.header}>
            <Ionicons name="cloud-download-outline" size={28} color={colors.primary} />
            <Text style={styles.title}>{required ? 'Atualizacao obrigatoria' : 'Atualizacao disponivel'}</Text>
          </View>
          <Text style={styles.body}>
            Ha uma versao mais recente do app: {latest.version} (build {latest.buildNumber}).
            Voce esta usando build {localBuildNumber}.
            {required ? ' Esta versao nao e mais suportada pelo servidor; atualize para continuar.' : ''}
          </Text>
          {latest.releaseNotes ? (
            <ScrollView style={styles.notesBox}>
              <Text style={styles.notesTitle}>Novidades</Text>
              <Text style={styles.notesText}>{latest.releaseNotes}</Text>
            </ScrollView>
          ) : null}
          <Text style={styles.hint}>
            Baixe o APK pelo portal web (login com a mesma conta) e instale por cima da versao atual.
          </Text>
          <View style={styles.actions}>
            {required ? null : (
              <TouchableOpacity style={styles.secondaryButton} onPress={onDismiss}>
                <Text style={styles.secondaryText}>Agora nao</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.primaryButton} onPress={() => void openDownloadPage()}>
              <Text style={styles.primaryText}>Abrir download</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    ...cardStyle,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  title: { ...typography.section, color: colors.text, flex: 1 },
  body: { ...typography.body, color: colors.text, lineHeight: 22, marginBottom: spacing.md },
  notesBox: {
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  notesTitle: { ...typography.caption, color: colors.gray, fontWeight: '700', marginBottom: 4 },
  notesText: { ...typography.bodySmall, color: colors.text, lineHeight: 20 },
  hint: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.lg, lineHeight: 20 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  secondaryButton: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  secondaryText: { ...typography.body, color: colors.gray, fontWeight: '600' },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  primaryText: { ...typography.button, color: colors.onPrimary },
});
