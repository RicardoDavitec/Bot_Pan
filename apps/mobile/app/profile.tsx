import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Switch,
  Linking,
} from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { AboutSystem } from '@/components/AboutSystem';
import { auth } from '@/lib/api';
import { devices } from '@/lib/api';
import { fetchAddressByCep } from '@/lib/viacep';
import { colors, spacing, radius, typography, cardStyle, inputStyle, primaryButtonStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import {
  getDisguiseMode,
  getHealthModeEnabled,
  getHealthRiskProfile,
  setDisguiseMode,
  setHealthModeEnabled,
  setHealthRiskProfile,
  PRIVACY_POLICY_URL,
  UNSUBSCRIBE_URL,
  CSAE_STANDARDS_URL,
} from '@/lib/settings';
import {
  buildDeviceIdentifier,
  getAppVersion,
  getDeviceName,
  getDevicePlatform,
} from '@/lib/device-signin';

function stripDigits(s: string) {
  return s.replace(/\D/g, '');
}

const HEALTH_RISK_LABEL: Record<'LOW' | 'MEDIUM' | 'HIGH', string> = {
  LOW: 'Baixo',
  MEDIUM: 'Medio',
  HIGH: 'Alto',
};

export default function ProfileScreen() {
  const marca = useMarcaManutencao();
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    cpf?: string;
    cep?: string;
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);
  const [disguiseMode, setDisguiseModeState] = useState(false);
  const [healthModeEnabled, setHealthModeEnabledState] = useState(false);
  const [healthRiskProfile, setHealthRiskProfileState] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');

  function load() {
    auth
      .me()
      .then((u) => {
        setUser(u);
        const parts = (u.name || '').trim().split(/\s+/);
        setFirstName(parts[0] ?? '');
        setLastName(parts.slice(1).join(' ') ?? '');
        setCep(u.cep ?? '');
        setStreet(u.street ?? '');
        setNumber(u.number ?? '');
        setComplement(u.complement ?? '');
        setNeighborhood(u.neighborhood ?? '');
        setCity(u.city ?? '');
        setState(u.state ?? '');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    getDisguiseMode().then(setDisguiseModeState).catch(() => {});
    getHealthModeEnabled().then(setHealthModeEnabledState).catch(() => {});
    getHealthRiskProfile().then(setHealthRiskProfileState).catch(() => {});
  }

  async function syncDeviceSettings(next: {
    camouflageEnabled: boolean;
    healthModeEnabled: boolean;
    healthRiskProfile: 'LOW' | 'MEDIUM' | 'HIGH';
  }) {
    if (!user?.id) return;
    try {
      const deviceIdentifier = await buildDeviceIdentifier(user.id);
      await devices.sync({
        deviceIdentifier,
        platform: getDevicePlatform(),
        appVersion: getAppVersion(),
        deviceName: getDeviceName(),
        camouflageEnabled: next.camouflageEnabled,
        healthModeEnabled: next.healthModeEnabled,
        healthRiskProfile: next.healthRiskProfile,
      });
    } catch {
      // Não bloqueia a tela de perfil caso sync do dispositivo falhe.
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  async function handleCepBlur() {
    const digits = stripDigits(cep);
    if (digits.length !== 8) return;
    setLoadingCep(true);
    try {
      const data = await fetchAddressByCep(cep);
      if (data) {
        setStreet(data.logradouro || '');
        setNeighborhood(data.bairro || '');
        setCity(data.localidade || '');
        setState(data.uf || '');
      }
    } finally {
      setLoadingCep(false);
    }
  }

  function handleCepChange(text: string) {
    const d = stripDigits(text).slice(0, 8);
    setCep(d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`);
  }

  async function handleSave() {
    Keyboard.dismiss();
    setSaving(true);
    setError('');
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      await auth.updateMe({
        name: fullName || undefined,
        cep: cep || undefined,
        street: street || undefined,
        number: number || undefined,
        complement: complement || undefined,
        neighborhood: neighborhood || undefined,
        city: city || undefined,
        state: state || undefined,
      });
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error || 'Erro ao carregar'}</Text>
        <TouchableOpacity
          style={[primaryButtonStyle, { marginTop: 16 }]}
          onPress={() => { setError(''); setLoading(true); load(); }}
        >
          <Text style={{ color: '#fff', fontWeight: '600' }}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Elemento className="elemento elemento-painel" data-maint-id="pprfm1">
        <span className="maint-tag" style={marca.estilo}>pprfm1</span>
      </Elemento>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmpcf1">
          <span className="maint-tag" style={marca.estilo}>qmpcf1</span>
        </Elemento>
        <Text style={styles.section}>Configurações</Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Modo discreto</Text>
            <Text style={styles.hint}>
              Simula app Calorias Facil (registro de calorias de alimentos comuns).
            </Text>
          </View>
          <Switch
            value={disguiseMode}
            onValueChange={async (v) => {
              setDisguiseModeState(v);
              await setDisguiseMode(v).catch(() => {});
              await syncDeviceSettings({
                camouflageEnabled: v,
                healthModeEnabled,
                healthRiskProfile,
              });
            }}
          />
        </View>
        <View style={[styles.row, { marginTop: spacing.md }]}> 
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Modo emergencia de saude</Text>
            <Text style={styles.hint}>
              Ativa o disparo em modo assistencial para pacientes de alto risco.
            </Text>
          </View>
          <Switch
            value={healthModeEnabled}
            onValueChange={async (v) => {
              setHealthModeEnabledState(v);
              await setHealthModeEnabled(v).catch(() => {});
              await syncDeviceSettings({
                camouflageEnabled: disguiseMode,
                healthModeEnabled: v,
                healthRiskProfile,
              });
            }}
          />
        </View>
        {healthModeEnabled ? (
          <View style={styles.riskGroup}>
            <Text style={styles.label}>Perfil de risco</Text>
            <View style={styles.riskRow}>
              {(['LOW', 'MEDIUM', 'HIGH'] as const).map((risk) => {
                const active = healthRiskProfile === risk;
                return (
                  <TouchableOpacity
                    key={risk}
                    style={[styles.riskChip, active && styles.riskChipActive]}
                    onPress={async () => {
                      setHealthRiskProfileState(risk);
                      await setHealthRiskProfile(risk).catch(() => {});
                      await syncDeviceSettings({
                        camouflageEnabled: disguiseMode,
                        healthModeEnabled,
                        healthRiskProfile: risk,
                      });
                    }}
                  >
                    <Text style={[styles.riskChipText, active && styles.riskChipTextActive]}>{HEALTH_RISK_LABEL[risk]}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : null}
      </View>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmpdd1">
          <span className="maint-tag" style={marca.estilo}>qmpdd1</span>
        </Elemento>
        <Text style={styles.section}>Dados pessoais</Text>
        <Text style={styles.label}>Nome</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor={colors.gray}
          value={firstName}
          onChangeText={setFirstName}
        />
        <Text style={styles.label}>Sobrenome</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Sobrenome"
          placeholderTextColor={colors.gray}
          value={lastName}
          onChangeText={setLastName}
        />
        <Text style={styles.label}>E-mail</Text>
        <Text style={styles.value}>{user.email}</Text>
        <Text style={styles.label}>CPF</Text>
        <Text style={styles.value}>{user.cpf ? `***.***.***-${user.cpf.slice(-2)}` : '-'}</Text>
      </View>

      <AboutSystem />

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmpsp1">
          <span className="maint-tag" style={marca.estilo}>qmpsp1</span>
        </Elemento>
        <Text style={styles.section}>Sobre e privacidade</Text>
        <Text style={styles.hint}>
          Veja mais detalhes sobre como seus dados são tratados, como solicitar exclusão e os padrões de segurança adotados.
        </Text>
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
          <Text style={styles.linkText}>Política de uso e privacidade</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(UNSUBSCRIBE_URL)}>
          <Text style={styles.linkText}>Descadastramento / exclusão de dados</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(CSAE_STANDARDS_URL)}>
          <Text style={styles.linkText}>Padrões contra abuso e exploração infantil (CSAE)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmpen1">
          <span className="maint-tag" style={marca.estilo}>qmpen1</span>
        </Elemento>
        <Text style={styles.section}>Endereço</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.label}>CEP</Text>
      <AppTextInput
        style={styles.input}
        placeholder="00000-000"
        placeholderTextColor={colors.gray}
        value={cep}
        onChangeText={handleCepChange}
        onBlur={handleCepBlur}
        keyboardType="number-pad"
        maxLength={9}
      />
      <Text style={styles.label}>Rua</Text>
      <AppTextInput
        style={styles.input}
        placeholder="Logradouro"
        placeholderTextColor={colors.gray}
        value={street}
        onChangeText={setStreet}
      />
      <Text style={styles.label}>Número</Text>
      <AppTextInput
        style={styles.input}
        placeholder="Nº"
        placeholderTextColor={colors.gray}
        value={number}
        onChangeText={setNumber}
      />
      <Text style={styles.label}>Complemento</Text>
      <AppTextInput
        style={styles.input}
        placeholder="Apto, bloco..."
        placeholderTextColor={colors.gray}
        value={complement}
        onChangeText={setComplement}
      />
      <Text style={styles.label}>Bairro</Text>
      <AppTextInput
        style={styles.input}
        placeholder="Bairro"
        placeholderTextColor={colors.gray}
        value={neighborhood}
        onChangeText={setNeighborhood}
      />
      <Text style={styles.label}>Cidade</Text>
      <AppTextInput
        style={styles.input}
        placeholder="Cidade"
        placeholderTextColor={colors.gray}
        value={city}
        onChangeText={setCity}
      />
      <Text style={styles.label}>UF</Text>
        <AppTextInput
          style={styles.input}
          placeholder="UF"
          placeholderTextColor={colors.gray}
          value={state}
          onChangeText={setState}
          maxLength={2}
          autoCapitalize="characters"
        />
        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{saving ? 'Salvando...' : 'Salvar'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { ...cardStyle, padding: spacing.lg, marginBottom: spacing.lg },
  section: { ...typography.section, color: colors.primary, marginBottom: spacing.md },
  label: { ...typography.caption, color: colors.gray, marginBottom: spacing.xs },
  hint: { ...typography.bodySmall, color: colors.gray, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  riskGroup: { marginTop: spacing.md },
  riskRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  riskChip: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  riskChipActive: {
    backgroundColor: colors.primary,
  },
  riskChipText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  riskChipTextActive: { color: colors.onPrimary },
  value: { ...typography.body, color: colors.text, marginBottom: spacing.md },
  error: { ...typography.bodySmall, color: colors.error, marginBottom: spacing.md },
  input: { ...inputStyle, marginBottom: spacing.md },
  button: { ...primaryButtonStyle, marginTop: spacing.sm },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.button, color: colors.onPrimary },
  linkButton: { marginTop: spacing.md },
  linkText: { ...typography.body, color: colors.primary, fontWeight: '600' },
});
