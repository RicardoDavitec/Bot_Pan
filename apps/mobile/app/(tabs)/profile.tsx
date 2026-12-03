import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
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
  Alert,
  Modal,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { auth, contacts, devices, hasAudioConsent, setToken, stations, type SigsCadastroFields, type StationProfile, type SupportLink, type User, type UserDevice } from '@/lib/api';
import { canBeContact, isContatoOnly } from '@/lib/user-profile';
import { notifyProfileChanged } from '@/lib/profile-events';
import { fetchAddressByCep } from '@/lib/viacep';
import { missingAddressMessage, SKIP_ADDRESS_LABEL, SKIP_ADDRESS_WARNING, SUS_ADDRESS_NOTICE } from '@/lib/address-cadastro';
import { clearStorage } from '@/lib/storage';
import { AppTextInput } from '@/components/AppTextInput';
import { AboutSystem } from '@/components/AboutSystem';
import { AjudaIcone } from '@/components/AjudaIcone';
import { colors, spacing, radius, typography, cardStyle, inputStyle, primaryButtonStyle } from '@/lib/theme';
import { gravarExibirCodigo, lerExibirCodigo } from '@/lib/maint-codigo';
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
  clearDeviceSigninToken,
  getAppBuildNumber,
  getAppVersion,
  getDeviceName,
  getDevicePlatform,
} from '@/lib/device-signin';
import { AppUpdateModal } from '@/components/AppUpdateModal';
import { checkAppUpdate, type LatestAppRelease } from '@/lib/app-update';
import { checkOverlayPermission, requestOverlayPermission } from '@/lib/permissions';
import {
  getUserFloatingBubbleEnabled,
  setUserFloatingBubbleEnabled,
  type UserFloatingProfile,
} from '@/lib/user-floating-bubble-settings';
import {
  hideUserFloatingBubble,
  isUserFloatingBubbleSupported,
  refreshUserFloatingBubbleAppearance,
  syncUserFloatingBubble,
} from '@/lib/user-floating-bubble';
import { CAMOUFLAGE_APP_NAME } from '@/lib/camouflage-copy';
import {
  fetchCoverageCapabilities,
  readCachedCoverage,
  type CoverageCapabilitiesResponse,
} from '@/lib/coverage-capabilities';

function stripDigits(s: string) {
  return s.replace(/\D/g, '');
}

const HEALTH_RISK_LABEL: Record<'LOW' | 'MEDIUM' | 'HIGH', string> = {
  LOW: 'Baixo',
  MEDIUM: 'Medio',
  HIGH: 'Alto',
};

function CodigoManutencao() {
  const [ligado, setLigado] = useState(false);
  const marca = useMarcaManutencao();

  useEffect(() => {
    void lerExibirCodigo().then(setLigado);
  }, []);

  return (
    <View style={styles.card}>
      <Elemento className="elemento" data-maint-id="qmman1">
        <span className="maint-tag" style={marca.estilo}>qmman1</span>
      </Elemento>
      <Text style={styles.section}>Manutenção</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Switch
          value={ligado}
          onValueChange={(proximo) => {
            setLigado(proximo);
            void gravarExibirCodigo(proximo);
          }}
        />
        <Text style={styles.value}>Exibir código de identificação para manutenção nos elementos do sistema.</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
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
  const [skipAddress, setSkipAddress] = useState(false);
  const [importingSigs, setImportingSigs] = useState(false);
  const [sigsCandidates, setSigsCandidates] = useState<SigsCadastroFields[] | null>(null);
  const [disguiseMode, setDisguiseModeState] = useState(false);
  const [roomToolEnabled, setRoomToolEnabled] = useState(true);
  const [roomJoinEnabled, setRoomJoinEnabled] = useState(true);
  const [roomPrivateEnabled, setRoomPrivateEnabled] = useState(true);
  const [roomToolOpen, setRoomToolOpen] = useState(true);
  const [audioConsent, setAudioConsentState] = useState(false);
  const [healthModeEnabled, setHealthModeEnabledState] = useState(false);
  const [healthRiskProfile, setHealthRiskProfileState] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [deviceList, setDeviceList] = useState<UserDevice[]>([]);
  const [deviceIdentifierLocal, setDeviceIdentifierLocal] = useState('');
  const [deviceActionLoadingId, setDeviceActionLoadingId] = useState<string | null>(null);
  const [deactivatingAccount, setDeactivatingAccount] = useState(false);
  const [supportLinks, setSupportLinks] = useState<SupportLink[]>([]);
  const [leaveModalLink, setLeaveModalLink] = useState<SupportLink | 'ALL' | null>(null);
  const [leaveReason, setLeaveReason] = useState('');
  const [leavingContact, setLeavingContact] = useState(false);
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [floatingEnabled, setFloatingEnabled] = useState(false);
  const [floatingLoading, setFloatingLoading] = useState(false);
  const [updatePrompt, setUpdatePrompt] = useState<{
    latest: LatestAppRelease;
    localBuildNumber: number;
    required?: boolean;
  } | null>(null);
  const [linkedStation, setLinkedStation] = useState<StationProfile | null>(null);
  const [coverage, setCoverage] = useState<CoverageCapabilitiesResponse | null>(null);

  const appVersion = getAppVersion() ?? '-';
  const appBuildNumber = getAppBuildNumber();
  // PEND-20261123-001: N1 (chat off) e camuflagem — prefs de sala ocultas/forçadas off.
  // Fail-closed até coverage carregar (evita flash editável em N1).
  const roomPrefsEditable = coverage?.capabilities.chat === true && !disguiseMode;

  function load() {
    void readCachedCoverage().then(setCoverage).catch(() => {});
    void fetchCoverageCapabilities().then(setCoverage).catch(() => {});
    Promise.all([auth.me(), devices.list()])
      .then(async ([u, loadedDevices]) => {
        setUser(u);
        setRoomToolEnabled(u.roomToolEnabled !== false);
        setRoomJoinEnabled(u.roomJoinEnabled !== false);
        setRoomPrivateEnabled(u.roomPrivateEnabled !== false);
        setRoomToolOpen(u.roomToolOpen !== false);
        setAudioConsentState(hasAudioConsent(u));
        setDeviceList(loadedDevices);
        if (canBeContact(u)) {
          contacts.listMySupportLinks().then(setSupportLinks).catch(() => setSupportLinks([]));
        } else {
          setSupportLinks([]);
        }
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
        setSkipAddress(false);
        const floatingProfile: UserFloatingProfile = isContatoOnly(u) ? 'contact' : 'emitter';
        void getUserFloatingBubbleEnabled(floatingProfile).then(setFloatingEnabled).catch(() => {});
        const localIdentifier = await buildDeviceIdentifier(u.id);
        setDeviceIdentifierLocal(localIdentifier);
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
      stations
        .me()
        .then(setLinkedStation)
        .catch(() => setLinkedStation(null));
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

  function applySigsFields(fields: SigsCadastroFields) {
    const parts = fields.name.trim().split(/\s+/);
    if (parts[0]) setFirstName(parts[0]);
    if (parts.length > 1) setLastName(parts.slice(1).join(' '));
    if (fields.cep) {
      const digits = fields.cep.replace(/\D/g, '').slice(0, 8);
      setCep(digits.length <= 5 ? digits : `${digits.slice(0, 5)}-${digits.slice(5)}`);
    }
    if (fields.street) setStreet(fields.street);
    if (fields.number) setNumber(fields.number);
    if (fields.neighborhood) setNeighborhood(fields.neighborhood);
    if (fields.city) setCity(fields.city);
    if (fields.state) setState(fields.state);
    setSkipAddress(false);
    setSigsCandidates(null);
    setError('');
  }

  async function handleImportSigs() {
    setImportingSigs(true);
    setError('');
    setSigsCandidates(null);
    try {
      const result = await auth.lookupSigsCadastro();
      if (result.mode === 'cpf') {
        applySigsFields(result.fields);
      } else if (result.mode === 'choose') {
        setSigsCandidates(result.candidates);
      } else {
        setError('Nenhum cadastro SIGS encontrado para este CPF ou nome.');
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Falha ao importar dados do SIGS');
    } finally {
      setImportingSigs(false);
    }
  }

  function handleCepChange(text: string) {
    const d = stripDigits(text).slice(0, 8);
    setCep(d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`);
  }

  async function handleSave() {
    Keyboard.dismiss();
    if (!skipAddress) {
      const addressError = missingAddressMessage({ cep, street, number, neighborhood, city, state });
      if (addressError) {
        setError(addressError);
        return;
      }
    }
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

  async function handleRemoveDevice(device: UserDevice) {
    const isLocal = device.deviceIdentifier === deviceIdentifierLocal;
    Alert.alert(
      'Remover dispositivo',
      isLocal
        ? 'Ao remover este dispositivo local, você perderá acesso e precisará fazer novo cadastro neste aparelho. Deseja continuar?'
        : 'Deseja remover este dispositivo da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            setError('');
            setDeviceActionLoadingId(device.id);
            try {
              await devices.remove(device.id);

              if (isLocal) {
                await auth.logout().catch(() => {});
                setToken(null);
                await clearStorage().catch(() => {});
                await clearDeviceSigninToken().catch(() => {});
                router.replace({ pathname: '/login', params: { notice: 'resignup-required' } });
                return;
              }

              setDeviceList((prev) => prev.filter((d) => d.id !== device.id));
            } catch (e: unknown) {
              setError(e instanceof Error ? e.message : 'Erro ao remover dispositivo');
            } finally {
              setDeviceActionLoadingId(null);
            }
          },
        },
      ],
    );
  }

  async function handleCheckUpdates() {
    setCheckingUpdates(true);
    setError('');
    try {
      const result = await checkAppUpdate({ force: true });
      if (result.status === 'update_available' || result.status === 'update_required') {
        setUpdatePrompt({
          latest: result.latest,
          localBuildNumber: result.localBuildNumber,
          required: result.status === 'update_required',
        });
        return;
      }
      if (result.status === 'up_to_date') {
        Alert.alert('App atualizado', `Voce ja esta na versao mais recente (build ${result.localBuildNumber}).`);
        return;
      }
      if (result.status === 'skipped' && result.reason === 'platform') {
        Alert.alert('Indisponivel', 'Verificacao automatica disponivel apenas no Android.');
        return;
      }
      Alert.alert('Verificacao indisponivel', 'Nao foi possivel consultar o servidor agora. Tente novamente mais tarde.');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao verificar atualizacoes');
    } finally {
      setCheckingUpdates(false);
    }
  }

  async function handleLeaveContactRole() {
    if (!leaveModalLink) return;
    const justification = leaveReason.trim();
    if (justification.length < 5) {
      setError('Informe uma justificativa com pelo menos 5 caracteres.');
      return;
    }
    setLeavingContact(true);
    setError('');
    try {
      if (leaveModalLink === 'ALL') {
        const result = await contacts.retireContactRole(justification);
        Alert.alert('Papel de contato', result.message);
        notifyProfileChanged();
      } else {
        await contacts.leaveAsContact(leaveModalLink.id, justification);
      }
      setLeaveModalLink(null);
      setLeaveReason('');
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao encerrar papel de contato');
    } finally {
      setLeavingContact(false);
    }
  }

  async function handleDeactivateAccount() {
    if (canBeContact(user) && supportLinks.length > 0) {
      Alert.alert(
        'Encerre o papel de contato primeiro',
        'Antes de cancelar a conta, deixe o papel de contato de emergencia de cada pessoa vinculada informando o motivo.',
      );
      return;
    }
    Alert.alert(
      'Cancelar minha conta',
      'Sua conta ficará inativa, sem acesso no app. Seus dados permanecerão na base e você precisará realizar novo cadastro para voltar a usar.',
      [
        { text: 'Voltar', style: 'cancel' },
        {
          text: 'Confirmar cancelamento',
          style: 'destructive',
          onPress: async () => {
            setDeactivatingAccount(true);
            setError('');
            try {
              await auth.deactivate('Cancelamento solicitado pelo usuario no app mobile');
              setToken(null);
              await clearStorage().catch(() => {});
              await clearDeviceSigninToken().catch(() => {});
              router.replace('/register');
            } catch (e: unknown) {
              setError(e instanceof Error ? e.message : 'Erro ao cancelar conta');
            } finally {
              setDeactivatingAccount(false);
            }
          },
        },
      ],
    );
  }

  async function handleLogout() {
    setError('');
    await hideUserFloatingBubble().catch(() => {});
    await auth.logout().catch(() => {});
    setToken(null);
    await clearStorage().catch(() => {});
    await clearDeviceSigninToken().catch(() => {});
    router.replace('/login');
  }

  function floatingProfileForUser(): UserFloatingProfile {
    return isContatoOnly(user) ? 'contact' : 'emitter';
  }

  async function handleFloatingToggle(next: boolean) {
    if (floatingLoading || !user) return;
    setFloatingLoading(true);
    try {
      const profile = floatingProfileForUser();
      if (next && Platform.OS === 'android') {
        const overlayOk = await checkOverlayPermission();
        if (!overlayOk) {
          Alert.alert(
            'Permissao de overlay',
            'Para usar o atalho flutuante, conceda "Exibir sobre outros apps".',
            [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Abrir configuracoes', onPress: () => void requestOverlayPermission() },
            ],
          );
          return;
        }
      }

      await setUserFloatingBubbleEnabled(profile, next);
      setFloatingEnabled(next);
      await syncUserFloatingBubble(profile, next);
    } finally {
      setFloatingLoading(false);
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pmobp1">
        <span className="maint-tag" style={marca.estilo}>pmobp1</span>
      </Elemento>
      {/* Conta */}
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmcta1">
          <span className="maint-tag" style={marca.estilo}>qmcta1</span>
        </Elemento>
        <Text style={styles.section}>Minha conta</Text>
        <Text style={styles.label}>Nome</Text>
        <Text style={styles.value}>{user.name || '-'}</Text>
        <Text style={styles.label}>E-mail</Text>
        <Text style={styles.value}>{user.email}</Text>
        <Text style={styles.label}>CPF</Text>
        <Text style={styles.value}>{user.cpf ? `***.***.***-${user.cpf.slice(-2)}` : '-'}</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
          <Text style={styles.logoutButtonText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>

      <CodigoManutencao />

      {linkedStation ? (
        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmest1">
            <span className="maint-tag" style={marca.estilo}>qmest1</span>
          </Elemento>
          <Text style={styles.section}>Estacao movel vinculada</Text>
          <Text style={styles.value}>{linkedStation.name}</Text>
          <Text style={styles.hint}>
            Voce esta cadastrado como rastreador GPS desta estacao. Abra o rastreador e toque em Iniciar rastreio.
          </Text>
          <TouchableOpacity
            style={[primaryButtonStyle, { marginTop: spacing.sm }]}
            onPress={() => router.push('/(station-tracker)')}
          >
            <Text style={{ color: colors.onPrimary, fontWeight: '700', textAlign: 'center' }}>
              Abrir rastreador GPS
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Preferências */}
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmper1">
          <span className="maint-tag" style={marca.estilo}>qmper1</span>
        </Elemento>
        <Text style={styles.section}>Permissoes de alerta</Text>
        <Text style={styles.hint}>
          Notificacoes, tela cheia (FSI), overlay, GPS e microfone — essenciais para contatos receberem
          alertas com o app fechado.
        </Text>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => router.push('/alert-permissions')}
        >
          <View style={styles.permissionLinkRow}>
            <Ionicons name="shield-checkmark-outline" size={22} color={colors.primary} />
            <Text style={styles.linkText}>Gerenciar permissoes de alerta</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </View>
        </TouchableOpacity>
      </View>

      {Platform.OS === 'android' && isUserFloatingBubbleSupported() && !linkedStation ? (
        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmatl1">
            <span className="maint-tag" style={marca.estilo}>qmatl1</span>
          </Elemento>
          <Text style={styles.section}>Atalho flutuante</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Modo flutuante</Text>
              <Text style={styles.hint}>
                {isContatoOnly(user)
                  ? 'Bolha para abrir alertas recebidos. Com o atalho ligado, uma notificacao discreta mantem o servico ativo com a tela bloqueada.'
                  : disguiseMode
                    ? `Bolha camuflada (${CAMOUFLAGE_APP_NAME}, icone kcal). Notificacao discreta mantem o atalho com tela bloqueada.`
                    : 'Bolha para abrir a tela de emergencia. Notificacao discreta mantem o atalho com tela bloqueada.'}
              </Text>
            </View>
            <Switch
              value={floatingEnabled}
              onValueChange={(value) => void handleFloatingToggle(value)}
              disabled={floatingLoading}
            />
          </View>
        </View>
      ) : null}

      {/* Preferências app */}
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmprf1">
          <span className="maint-tag" style={marca.estilo}>qmprf1</span>
        </Elemento>
        <Text style={styles.section}>Preferências</Text>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Modo discreto</Text>
            <Text style={styles.hint}>
              Simula o app {CAMOUFLAGE_APP_NAME} (calorias de alimentos comuns). A bolha flutuante usa
              icone kcal quando este modo estiver ativo.
            </Text>
          </View>
          <Switch
            value={disguiseMode}
            onValueChange={async (v) => {
              setDisguiseModeState(v);
              await setDisguiseMode(v).catch(() => {});
              if (user && !isContatoOnly(user)) {
                setRoomToolEnabled(!v);
                await auth.updateMe({ roomToolEnabled: !v }).catch(() => {});
              }
              await syncDeviceSettings({
                camouflageEnabled: v,
                healthModeEnabled,
                healthRiskProfile,
              });
              if (floatingEnabled) {
                await refreshUserFloatingBubbleAppearance(floatingProfileForUser()).catch(() => {});
              }
            }}
          />
        </View>
        {user && !isContatoOnly(user) ? (
          <View style={[styles.row, { marginTop: spacing.md }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Gravar áudio ao acionar o alerta</Text>
              <Text style={styles.hint}>
                Grava alguns segundos do ambiente para a central e seus contatos. O alerta funciona com ou sem áudio.
              </Text>
            </View>
            <Switch
              value={audioConsent}
              onValueChange={(value) => {
                setAudioConsentState(value);
                auth
                  .setAudioConsent(value)
                  .then((u) => setAudioConsentState(hasAudioConsent(u)))
                  .catch(() => {
                    setAudioConsentState(!value);
                    Alert.alert('Erro', 'Não foi possível salvar sua escolha. Tente novamente.');
                  });
              }}
            />
          </View>
        ) : null}
        {roomPrefsEditable && user && !isContatoOnly(user) ? (
          <View style={[styles.row, { marginTop: spacing.md }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Permitir uso da Sala de comunicação interativa.</Text>
            </View>
            <Switch
              value={roomToolEnabled}
              onValueChange={(value) => {
                setRoomToolEnabled(value);
                void auth.updateMe({ roomToolEnabled: value }).catch(() => {});
              }}
            />
          </View>
        ) : null}
        {roomPrefsEditable && (user && !isContatoOnly(user) ? roomToolEnabled : roomToolOpen) ? (
          <>
            <View style={[styles.row, { marginTop: spacing.md }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Permitir MINHA inclusão/participação na Sala de comunicação</Text>
              </View>
              <Switch
                value={roomJoinEnabled}
                onValueChange={(value) => {
                  setRoomJoinEnabled(value);
                  void auth.updateMe({ roomJoinEnabled: value }).catch(() => {});
                }}
              />
            </View>
            <View style={[styles.row, { marginTop: spacing.md }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Permitir que conversem comigo no modo privado</Text>
              </View>
              <Switch
                value={roomPrivateEnabled}
                onValueChange={(value) => {
                  setRoomPrivateEnabled(value);
                  void auth.updateMe({ roomPrivateEnabled: value }).catch(() => {});
                }}
              />
            </View>
          </>
        ) : null}
        {user?.service === 'BOTH' ? (
          <>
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
          </>
        ) : user?.service === 'HEALTH' ? (
          <Text style={[styles.hint, { marginTop: spacing.md }]}>
            Modo saúde definido no cadastro. O interruptor local não se aplica a este perfil.
          </Text>
        ) : null}
      </View>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmdad1">
          <span className="maint-tag" style={marca.estilo}>qmdad1</span>
        </Elemento>
        <Text style={styles.section}>Dados pessoais</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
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
        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>{saving ? 'Salvando...' : 'Salvar nome'}</Text>
        </TouchableOpacity>
      </View>
      {/* Endereço */}
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmend1">
          <span className="maint-tag" style={marca.estilo}>qmend1</span>
        </Elemento>
        <Text style={styles.section}>Endereço</Text>
        <AjudaIcone id="config-endereco" />
        {user.service === 'HEALTH' || user.service === 'BOTH' ? (
          <Text style={styles.susNotice}>{SUS_ADDRESS_NOTICE}</Text>
        ) : null}
        <TouchableOpacity style={styles.termsRow} onPress={() => setSkipAddress((current) => !current)}>
          <View
            style={[
              styles.checkbox,
              { backgroundColor: skipAddress ? colors.primary : 'transparent', borderColor: colors.primary },
            ]}
          />
          <Text style={styles.termsText}>{SKIP_ADDRESS_LABEL}</Text>
        </TouchableOpacity>
        {skipAddress ? <Text style={styles.susNotice}>{SKIP_ADDRESS_WARNING}</Text> : null}
        <TouchableOpacity
          style={[styles.button, importingSigs && styles.buttonDisabled]}
          onPress={() => void handleImportSigs()}
          disabled={importingSigs}
        >
          <Text style={styles.buttonText}>{importingSigs ? 'Importando...' : 'Importar dados'}</Text>
        </TouchableOpacity>
        {sigsCandidates ? (
          <View style={{ marginTop: spacing.sm }}>
            <Text style={styles.hint}>CPF não encontrado. Selecione o nome mais parecido:</Text>
            {sigsCandidates.map((candidate) => (
              <TouchableOpacity
                key={candidate.matricula}
                style={[styles.linkButton, { marginTop: spacing.xs }]}
                onPress={() => applySigsFields(candidate)}
              >
                <Text style={styles.linkText}>{candidate.displayName}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
        <Text style={styles.label}>{skipAddress ? 'CEP' : 'CEP *'}</Text>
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
          <Text style={styles.buttonText}>{saving ? 'Salvando...' : 'Salvar endereço'}</Text>
        </TouchableOpacity>
      </View>
      {/* Sobre e privacidade */}
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmapp1">
          <span className="maint-tag" style={marca.estilo}>qmapp1</span>
        </Elemento>
        <Text style={styles.section}>App e atualizacoes</Text>
        <Text style={styles.label}>Versao instalada</Text>
        <Text style={styles.value}>
          {appVersion}
          {appBuildNumber ? ` (build ${appBuildNumber})` : ''}
        </Text>
        <TouchableOpacity
          style={[styles.linkButton, checkingUpdates && styles.buttonDisabled]}
          onPress={() => void handleCheckUpdates()}
          disabled={checkingUpdates}
        >
          <View style={styles.permissionLinkRow}>
            <Ionicons name="cloud-download-outline" size={22} color={colors.primary} />
            <Text style={styles.linkText}>
              {checkingUpdates ? 'Verificando atualizacoes...' : 'Verificar atualizacoes'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </View>
        </TouchableOpacity>
      </View>

      <AboutSystem />

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmsob1">
          <span className="maint-tag" style={marca.estilo}>qmsob1</span>
        </Elemento>
        <Text style={styles.section}>Sobre e privacidade</Text>
        <Text style={styles.hint}>
          Veja mais detalhes sobre como seus dados são tratados, como solicitar exclusão e os padrões de segurança adotados.
        </Text>
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
          <Text style={styles.linkText}>Política de uso e privacidade</Text>
        </TouchableOpacity>
        {disguiseMode ? null : (
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => Linking.openURL('https://panico.franca.sp.gov.br/ajuda')}
          >
            <Text style={styles.linkText}>Ajuda</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(UNSUBSCRIBE_URL)}>
          <Text style={styles.linkText}>Descadastramento / exclusão de dados</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkButton} onPress={() => Linking.openURL(CSAE_STANDARDS_URL)}>
          <Text style={styles.linkText}>Padrões contra abuso e exploração infantil (CSAE)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmdis1">
          <span className="maint-tag" style={marca.estilo}>qmdis1</span>
        </Elemento>
        <Text style={styles.section}>Dispositivos vinculados</Text>
        <Text style={styles.hint}>
          Você pode remover este dispositivo local ou qualquer outro vinculado à sua conta.
        </Text>
        {deviceList.length === 0 ? (
          <Text style={styles.value}>Nenhum dispositivo ativo encontrado.</Text>
        ) : (
          deviceList.map((device) => {
            const isLocal = device.deviceIdentifier === deviceIdentifierLocal;
            const loadingAction = deviceActionLoadingId === device.id;
            return (
              <View key={device.id} style={styles.deviceItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.deviceTitle}>
                    {device.deviceName || `Dispositivo ${device.platform.toUpperCase()}`}
                    {isLocal ? ' (local)' : ''}
                  </Text>
                  <Text style={styles.deviceDetail}>Plataforma: {device.platform}</Text>
                  <Text style={styles.deviceDetail}>Versão app: {device.appVersion || '-'}</Text>
                  <Text style={styles.deviceDetail}>
                    Último acesso: {device.lastSeenAt ? new Date(device.lastSeenAt).toLocaleString('pt-BR') : 'sem registro'}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.removeDeviceButton, loadingAction && styles.buttonDisabled]}
                  onPress={() => handleRemoveDevice(device)}
                  disabled={loadingAction}
                >
                  <Text style={styles.removeDeviceButtonText}>{loadingAction ? 'Removendo...' : 'Remover'}</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>

      {canBeContact(user) ? (
        <View style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmpap1">
            <span className="maint-tag" style={marca.estilo}>qmpap1</span>
          </Elemento>
          <Text style={styles.section}>Papel de contato de emergencia</Text>
          <Text style={styles.hint}>
            Voce atua como contato de apoio. Para deixar esse papel, informe o motivo para cada pessoa vinculada.
          </Text>
          {supportLinks.length === 0 ? (
            <Text style={styles.value}>Nenhum vinculo ativo como contato de apoio.</Text>
          ) : (
            supportLinks.map((link) => (
              <View key={link.id} style={styles.supportLinkItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.deviceTitle}>{link.user.name}</Text>
                  <Text style={styles.deviceDetail}>Contato de emergencia vinculado</Text>
                </View>
                <TouchableOpacity
                  style={styles.leaveContactButton}
                  onPress={() => {
                    setLeaveReason('');
                    setLeaveModalLink(link);
                  }}
                >
                  <Text style={styles.leaveContactButtonText}>Deixar papel</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
          {isContatoOnly(user) ? null : (
            <TouchableOpacity
              style={[styles.leaveContactButton, { marginTop: spacing.md, alignSelf: 'flex-start' }]}
              onPress={() => {
                setLeaveReason('');
                setLeaveModalLink('ALL');
              }}
            >
              <Text style={styles.leaveContactButtonText}>Deixar de ser contato de emergência</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : null}

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmger1">
          <span className="maint-tag" style={marca.estilo}>qmger1</span>
        </Elemento>
        <Text style={styles.section}>Gerenciar conta</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity
          style={[styles.cancelAccountButton, deactivatingAccount && styles.buttonDisabled]}
          onPress={handleDeactivateAccount}
          disabled={deactivatingAccount}
        >
          <Text style={styles.cancelAccountButtonText}>
            {deactivatingAccount ? 'Cancelando conta...' : 'Cancelar minha conta'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={leaveModalLink !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!leavingContact) {
            setLeaveModalLink(null);
            setLeaveReason('');
          }
        }}
      >
        <View style={styles.modalBackdrop}>
          <Elemento className="elemento" data-maint-id="jsair1">
            <span className="maint-tag" style={marca.estilo}>jsair1</span>
          </Elemento>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Deixar papel de contato</Text>
            <Text style={styles.modalQuestion}>
              {leaveModalLink === 'ALL'
                ? 'Voce deixa de ser contato de todas as pessoas vinculadas. Por que?'
                : `Por que esta deixando o papel de contato de ${leaveModalLink?.user.name ?? 'esta pessoa'}?`}
            </Text>
            <AppTextInput
              style={[styles.input, styles.modalInput]}
              placeholder="Descreva o motivo (obrigatorio)"
              placeholderTextColor={colors.gray}
              value={leaveReason}
              onChangeText={setLeaveReason}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!leavingContact}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setLeaveModalLink(null);
                  setLeaveReason('');
                }}
                disabled={leavingContact}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmButton, leavingContact && styles.buttonDisabled]}
                onPress={handleLeaveContactRole}
                disabled={leavingContact}
              >
                <Text style={styles.modalConfirmText}>
                  {leavingContact ? 'Encerrando...' : 'Confirmar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {updatePrompt ? (
        <AppUpdateModal
          visible
          latest={updatePrompt.latest}
          localBuildNumber={updatePrompt.localBuildNumber}
          required={updatePrompt.required}
          onDismiss={() => setUpdatePrompt(null)}
        />
      ) : null}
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
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginVertical: spacing.sm },
  checkbox: { width: 18, height: 18, borderWidth: 2, borderRadius: 4, marginTop: 2 },
  termsText: { ...typography.bodySmall, color: colors.text, flex: 1 },
  susNotice: {
    ...typography.bodySmall,
    color: '#8A5A00',
    backgroundColor: '#FFF4D6',
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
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
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
  },
  logoutButtonText: { ...typography.button, color: colors.onPrimary },
  linkButton: { marginTop: spacing.md },
  permissionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  linkText: { ...typography.body, color: colors.primary, fontWeight: '600', flex: 1 },
  deviceItem: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  deviceTitle: { ...typography.body, color: colors.text, fontWeight: '600' },
  deviceDetail: { ...typography.caption, color: colors.gray, marginTop: 2 },
  removeDeviceButton: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  removeDeviceButtonText: { ...typography.caption, color: colors.error, fontWeight: '600' },
  cancelAccountButton: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  cancelAccountButtonText: { ...typography.body, color: colors.error, fontWeight: '700' },
  supportLinkItem: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  leaveContactButton: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  leaveContactButtonText: { ...typography.caption, color: colors.error, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    ...cardStyle,
    padding: spacing.lg,
  },
  modalTitle: { ...typography.section, color: colors.text, marginBottom: spacing.sm },
  modalQuestion: { ...typography.body, color: colors.text, marginBottom: spacing.md, lineHeight: 22 },
  modalInput: { minHeight: 100, marginBottom: spacing.md },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  modalCancelButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  modalCancelText: { ...typography.body, color: colors.gray, fontWeight: '600' },
  modalConfirmButton: {
    backgroundColor: colors.error,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  modalConfirmText: { ...typography.button, color: colors.onPrimary },
});
