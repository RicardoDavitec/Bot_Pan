import { Text, View } from 'react-native';
import Constants from 'expo-constants';
import { colors, spacing, typography, cardStyle } from '@/lib/theme';

const WEB_PANEL = {
  name: 'Safe Vida — Botão do Pânico',
  version: '0.2.5 (build 5)',
  url: 'https://panico.franca.sp.gov.br',
  package: '@bot-pan/web',
  description:
    'Painel web de operação do Botão do Pânico: eventos ao vivo, usuários, contatos, cuidadores, estações e chat com o SAMU.',
};

const APP_DESCRIPTION =
  'Aplicativo de assistência em saúde e botão do pânico: alerta de emergência, contatos, cuidadores e comunicação com o SAMU.';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ marginTop: spacing.xs }}>
      <Text style={{ ...typography.caption, color: colors.gray }}>{label}</Text>
      <Text style={{ ...typography.body, color: colors.text }}>{value}</Text>
    </View>
  );
}

export function AboutSystem() {
  const appName = Constants.expoConfig?.name ?? 'VitaGuard';
  const appVersion = Constants.expoConfig?.version ?? '—';
  const appPackage = Constants.expoConfig?.android?.package ?? 'br.gov.sp.franca.vitaguard';

  return (
    <View style={{ ...cardStyle, gap: spacing.sm }}>
      <Text style={{ ...typography.body, fontWeight: '700', color: colors.text }}>Sobre</Text>

      <Text style={{ ...typography.body, fontWeight: '700', color: colors.text, marginTop: spacing.sm }}>
        Painel web
      </Text>
      <Row label="Nome" value={WEB_PANEL.name} />
      <Row label="Versão" value={WEB_PANEL.version} />
      <Row label="URL" value={WEB_PANEL.url} />
      <Row label="Pacote" value={WEB_PANEL.package} />
      <Row label="Descrição" value={WEB_PANEL.description} />

      <Text style={{ ...typography.body, fontWeight: '700', color: colors.text, marginTop: spacing.md }}>
        Aplicativo
      </Text>
      <Row label="Nome" value={appName} />
      <Row label="Versão" value={appVersion} />
      <Row label="Pacote" value={appPackage} />
      <Row label="Descrição" value={APP_DESCRIPTION} />

      <View style={{ marginTop: spacing.md }}>
        <Text style={{ ...typography.bodySmall, color: colors.text }}>
          Desenvolvimento: Departamento de Informática da Prefeitura Municipal de Franca
        </Text>
        <Text style={{ ...typography.bodySmall, color: colors.text, marginTop: spacing.xs }}>
          Copyright 2026
        </Text>
        <Text style={{ ...typography.bodySmall, color: colors.text, marginTop: spacing.xs }}>
          Responsabilidade equipe técnica: Analista Dr. Ricardo David
        </Text>
      </View>
    </View>
  );
}
