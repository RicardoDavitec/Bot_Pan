import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
  Image,
  Alert,
  Keyboard,
  Linking,
} from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { auth, setToken, devices } from '@/lib/api';
import { setStoredToken, setStoredRefreshToken, setStoredUser } from '@/lib/storage';
import { registerPushTokenIfPossible } from '@/lib/push-notifications';
import { resolvePostAuthRoute } from '@/lib/user-profile';
import {
  buildDeviceIdentifier,
  getAppVersion,
  getDeviceName,
  getDevicePlatform,
  setDeviceSigninToken,
} from '@/lib/device-signin';
import { fetchAddressByCep } from '@/lib/viacep';
import { ENABLE_REGISTRATION } from '@/lib/feature-flags';
import { missingAddressMessage, SKIP_ADDRESS_LABEL, SKIP_ADDRESS_WARNING, SUS_ADDRESS_NOTICE } from '@/lib/address-cadastro';
import { colors, spacing, radius, typography, cardStyle, inputStyle, primaryButtonStyle } from '@/lib/theme';
import { getDisguiseMode, getHealthModeEnabled, getHealthRiskProfile } from '@/lib/settings';

function stripDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function formatCpfDisplay(digits: string): string {
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

type RegisterProfile = 'titular_panic' | 'titular_health' | 'titular_both' | 'contact' | 'caregiver';

const PROFILE_FROM_PARAM: Record<string, RegisterProfile> = {
  TITULAR_PANIC: 'titular_panic',
  TITULAR_HEALTH: 'titular_health',
  TITULAR_BOTH: 'titular_both',
  CONTATO: 'contact',
  CUIDADOR: 'caregiver',
};

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ perfil?: string; convite?: string }>();
  const inviteCode = typeof params.convite === 'string' ? params.convite.trim() : '';
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [profileType, setProfileType] = useState<RegisterProfile>(
    () => PROFILE_FROM_PARAM[String(params.perfil ?? '').toUpperCase()] ?? 'titular_panic',
  );
  const [justification, setJustification] = useState('');
  const [skipAddress, setSkipAddress] = useState(false);
  const [contactCpfs, setContactCpfs] = useState<string[]>(['', '', '']);
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cepError, setCepError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('@panico_terms_accepted')
      .then((v) => setTermsAccepted(v === '1'))
      .catch(() => {});
  }, []);

  async function handleCepBlur() {
    const digits = stripDigits(cep);
    if (digits.length !== 8) return;
    setLoadingCep(true);
    setCepError('');
    try {
      const data = await fetchAddressByCep(cep);
      if (data) {
        setStreet(data.logradouro || '');
        setNeighborhood(data.bairro || '');
        setCity(data.localidade || '');
        setState(data.uf || '');
      } else {
        setCepError('CEP não encontrado.');
      }
    } catch (e) {
      setCepError(e instanceof Error ? e.message : 'Erro ao buscar CEP.');
    } finally {
      setLoadingCep(false);
    }
  }

  function handleCepChange(text: string) {
    const d = stripDigits(text).slice(0, 8);
    setCep(d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`);
  }

  function handleCpfChange(text: string) {
    const d = stripDigits(text).slice(0, 11);
    if (d.length <= 3) setCpf(d);
    else if (d.length <= 6) setCpf(`${d.slice(0, 3)}.${d.slice(3)}`);
    else if (d.length <= 9) setCpf(`${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`);
    else setCpf(`${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`);
  }

  function handleContactCpfChange(index: number, text: string) {
    const d = stripDigits(text).slice(0, 11);
    const formatted = d.length <= 3 ? d : d.length <= 6 ? `${d.slice(0, 3)}.${d.slice(3)}` : d.length <= 9 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}` : `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
    const next = [...contactCpfs];
    next[index] = formatted;
    setContactCpfs(next);
  }

  function handlePhoneChange(text: string) {
    const d = stripDigits(text).slice(0, 11);
    if (d.length <= 2) setPhone(d.length ? `(${d}` : '');
    else if (d.length <= 6) setPhone(`(${d.slice(0, 2)}) ${d.slice(2)}`);
    else if (d.length <= 10) setPhone(`(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`);
    else setPhone(`(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`);
  }

  async function handleRegister() {
    Keyboard.dismiss();
    if (!termsAccepted) {
      setError('Você precisa aceitar os termos de uso para continuar.');
      return;
    }
    const cpfDigits = stripDigits(cpf);
    if (cpfDigits.length !== 11) {
      setError('CPF deve ter 11 dígitos.');
      return;
    }
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!fullName || !email.trim() || !password) {
      setError('Preencha nome, sobrenome, e-mail e senha.');
      return;
    }
    const phoneDigits = stripDigits(phone);
    if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
      setError('Informe um telefone válido com DDD (10 ou 11 dígitos).');
      return;
    }
    if (password.length < 8) {
      setError('Senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (!skipAddress) {
      const addressError = missingAddressMessage({ cep, street, number, neighborhood, city, state });
      if (addressError) {
        setError(addressError);
        return;
      }
    }
    const isCaregiver = profileType === 'caregiver';
    const supportOnly = profileType === 'contact';
    if (!isCaregiver && !supportOnly) {
      const list = [...new Set(contactCpfs.map((s) => stripDigits(s)).filter((s) => s.length === 11))];
      const selfCpf = cpfDigits;
      if (list.some((c) => c === selfCpf)) {
        setError('Você não pode se adicionar como contato.');
        return;
      }
    }
    setError('');
    setCepError('');
    setLoading(true);
    try {
      const contactCpfsDigits = supportOnly ? undefined : contactCpfs.map((s) => stripDigits(s)).filter((s) => s.length === 11);
      const result = await auth.register({
        name: fullName,
        email: email.trim(),
        cpf: cpfDigits,
        password,
        profileType: isCaregiver ? 'CUIDADOR' : supportOnly ? 'CONTATO' : 'TITULAR',
        service: isCaregiver || supportOnly
          ? undefined
          : profileType === 'titular_health' ? 'HEALTH' : profileType === 'titular_both' ? 'BOTH' : 'PANIC',
        contactCpfs: contactCpfsDigits?.length ? contactCpfsDigits : undefined,
        cep: cep || undefined,
        street: street || undefined,
        number: number || undefined,
        complement: complement || undefined,
        neighborhood: neighborhood || undefined,
        city: city || undefined,
        state: state || undefined,
        phone: phoneDigits,
        signupJustification: justification.trim() || undefined,
        inviteCode: inviteCode || undefined,
      });

      if (result.accountStatus === 'PENDING' || /pendente/i.test(result.message ?? '')) {
        Alert.alert(
          'Cadastro enviado',
          'Seu cadastro foi recebido e esta pendente de aprovacao. Voce sera liberado apos analise do administrador.',
          [
            {
              text: 'Ir para login',
              onPress: () =>
                router.replace({
                  pathname: '/login',
                  params: { email: email.trim(), notice: 'pending' },
                }),
            },
          ],
        );
        return;
      }

      const notFound = result.notFoundCpfs ?? [];
      if (notFound.length > 0) {
        const msg = `Os seguintes CPFs ainda não estão cadastrados no app:\n${notFound.map((c) => formatCpfDisplay(c)).join('\n')}\n\nAvise essas pessoas para baixar o aplicativo e se cadastrar. Você já foi cadastrado e os contatos que já estavam no app foram vinculados.`;
        Alert.alert('Contatos não cadastrados', msg, [
          {
            text: 'Entendi',
            onPress: () => finishLogin(),
          },
        ]);
      } else {
        await finishLogin();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  }

  async function finishLogin() {
    const { access_token, refresh_token, user } = await auth.login(email.trim(), password);
    setToken(access_token);
    await setStoredToken(access_token);
    if (refresh_token) {
      await setStoredRefreshToken(refresh_token);
    }
    await setStoredUser(JSON.stringify(user));

    if (user?.id) {
      const deviceIdentifier = await buildDeviceIdentifier(user.id);
      const provision = await auth.registerDeviceSigninToken({
        deviceIdentifier,
        platform: getDevicePlatform(),
        appVersion: getAppVersion(),
        deviceName: getDeviceName(),
      });
      await setDeviceSigninToken(provision.signinToken);

      const [camouflageEnabled, healthModeEnabled, healthRiskProfile] = await Promise.all([
        getDisguiseMode(),
        getHealthModeEnabled(),
        getHealthRiskProfile(),
      ]);

      await devices.sync({
        deviceIdentifier,
        platform: getDevicePlatform(),
        appVersion: getAppVersion(),
        deviceName: getDeviceName(),
        camouflageEnabled,
        healthModeEnabled,
        healthRiskProfile,
      });
    }

    registerPushTokenIfPossible(user?.id).catch(() => {});
    const route = await resolvePostAuthRoute(user);
    router.replace(route);
  }

  if (!ENABLE_REGISTRATION) {
    return (
      <View style={styles.containerDisabled}>
        <Text style={styles.titleDisabled}>Cadastro temporariamente indisponível</Text>
        <Text style={styles.messageDisabled}>
          O cadastro de novos usuários pelo app está em fase de testes. Entre em contato com o suporte para obter acesso.
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/login')}>
          <Text style={styles.backButtonText}>Voltar ao login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo-prefeitura-franca.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Prefeitura de Franca"
          />
        </View>
        <Text style={styles.subtitle}>Cadastre-se para usar a Assistencia em Saude. CPF e obrigatorio.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.section}>Dados pessoais</Text>
        <Text style={styles.label}>Nome *</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor={colors.gray}
          value={firstName}
          onChangeText={setFirstName}
        />
        <Text style={styles.label}>Sobrenome *</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Sobrenome"
          placeholderTextColor={colors.gray}
          value={lastName}
          onChangeText={setLastName}
        />
        <Text style={styles.label}>E-mail *</Text>
        <AppTextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor={colors.gray}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.label}>Telefone *</Text>
        <AppTextInput
          style={styles.input}
          placeholder="(00) 00000-0000"
          placeholderTextColor={colors.gray}
          value={phone}
          onChangeText={handlePhoneChange}
          keyboardType="phone-pad"
          maxLength={16}
        />
        <Text style={styles.label}>CPF *</Text>
        <AppTextInput
          style={styles.input}
          placeholder="000.000.000-00"
          placeholderTextColor={colors.gray}
          value={cpf}
          onChangeText={handleCpfChange}
          keyboardType="number-pad"
          maxLength={14}
        />
        <Text style={styles.label}>Senha * (mín. 8 caracteres)</Text>
        <View style={styles.passwordRow}>
          <AppTextInput
            style={styles.passwordInput}
            placeholder="Senha"
            placeholderTextColor={colors.gray}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowPassword((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.gray}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>Perfil</Text>
        {inviteCode ? (
          <Text style={styles.susNotice}>Você recebeu um convite. Após o cadastro, aceite o vínculo em «Convites».</Text>
        ) : null}
        <View style={styles.profileTypeRow}>
          {([
            ['titular_panic', 'Usuário pânico'],
            ['titular_health', 'Usuário saúde'],
            ['titular_both', 'Usuário pânico & saúde'],
            ['contact', 'Contato'],
            ['caregiver', 'Cuidador'],
          ] as const).map(([value, label]) => (
            <TouchableOpacity
              key={value}
              style={[styles.profileTypeChip, profileType === value && styles.profileTypeChipActive]}
              onPress={() => setProfileType(value)}
            >
              <Text style={[styles.profileTypeChipText, profileType === value && styles.profileTypeChipTextActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.hint}>
          {profileType === 'caregiver'
            ? 'Cuidadores atendem titulares do servico Saude. Cadastro pode ficar pendente de aprovacao.'
            : profileType === 'contact'
              ? 'Voce recebera alertas de titulares que o vinculem como contato de apoio.'
              : 'Titulares podem cadastrar contatos de emergencia e acionar alertas.'}
        </Text>
        <Text style={styles.label}>Justificativa</Text>
        <AppTextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="Por que você precisa do acesso (ex.: indicação da UBS, CRAS, delegacia)"
          placeholderTextColor={colors.gray}
          value={justification}
          onChangeText={setJustification}
          multiline
          maxLength={500}
        />

        {profileType !== 'caregiver' && profileType !== 'contact' && (
          <>
            <Text style={styles.section}>Contatos de emergência (até 3)</Text>
            <Text style={styles.hint}>
              Informe o CPF de até 3 pessoas que receberão seu alerta. Elas precisam estar cadastradas no app. Se não estiverem, você será avisado para pedir que baixem o app e se cadastrem.
            </Text>
            {[0, 1, 2].map((i) => (
              <View key={i}>
                <Text style={styles.label}>CPF contato {i + 1}</Text>
                <AppTextInput
                  style={styles.input}
                  placeholder="000.000.000-00"
                  placeholderTextColor={colors.gray}
                  value={contactCpfs[i]}
                  onChangeText={(t) => handleContactCpfChange(i, t)}
                  keyboardType="number-pad"
                  maxLength={14}
                />
              </View>
            ))}
          </>
        )}

        <View style={styles.termsRow}>
          <TouchableOpacity
            onPress={() => {
              const next = !termsAccepted;
              setTermsAccepted(next);
              AsyncStorage.setItem('@panico_terms_accepted', next ? '1' : '0').catch(() => {});
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: termsAccepted }}
          >
            <View
              style={[
                styles.checkbox,
                { backgroundColor: termsAccepted ? colors.primary : 'transparent', borderColor: colors.primary },
              ]}
            />
          </TouchableOpacity>
          <Text
            style={[styles.termsText, styles.termsLink]}
            onPress={() => void Linking.openURL('https://panico.franca.sp.gov.br/politicas/')}
          >
            Li e aceito os termos de uso, incluindo a gravação de voz e o uso da minha localização em caso de emergência.
          </Text>
        </View>

        <Text style={styles.section}>Endereço</Text>
        {profileType === 'titular_health' || profileType === 'titular_both' ? (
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
        <Text style={styles.label}>{skipAddress ? 'CEP' : 'CEP *'}</Text>
        <View style={styles.row}>
          <AppTextInput
            style={[styles.input, styles.inputCep]}
            placeholder="00000-000"
            placeholderTextColor={colors.gray}
            value={cep}
            onChangeText={handleCepChange}
            onBlur={handleCepBlur}
            keyboardType="number-pad"
            maxLength={9}
          />
          {loadingCep ? <ActivityIndicator size="small" color={colors.primary} style={styles.cepLoader} /> : null}
        </View>
        {cepError ? <Text style={{ color: colors.error, fontSize: 12, marginTop: 4 }}>{cepError}</Text> : null}
        <Text style={styles.label}>{skipAddress ? 'Rua' : 'Rua *'}</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Logradouro"
          placeholderTextColor={colors.gray}
          value={street}
          onChangeText={setStreet}
        />
        <View style={styles.row2}>
          <View style={styles.half}>
            <Text style={styles.label}>{skipAddress ? 'Número' : 'Número *'}</Text>
            <AppTextInput
              style={styles.input}
              placeholder="Nº"
              placeholderTextColor={colors.gray}
              value={number}
              onChangeText={setNumber}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Complemento</Text>
            <AppTextInput
              style={styles.input}
              placeholder="Apto, bloco..."
              placeholderTextColor={colors.gray}
              value={complement}
              onChangeText={setComplement}
            />
          </View>
        </View>
        <Text style={styles.label}>{skipAddress ? 'Bairro' : 'Bairro *'}</Text>
        <AppTextInput
          style={styles.input}
          placeholder="Bairro"
          placeholderTextColor={colors.gray}
          value={neighborhood}
          onChangeText={setNeighborhood}
        />
        <View style={styles.row2}>
          <View style={styles.half}>
            <Text style={styles.label}>{skipAddress ? 'Cidade' : 'Cidade *'}</Text>
            <AppTextInput
              style={styles.input}
              placeholder="Cidade"
              placeholderTextColor={colors.gray}
              value={city}
              onChangeText={setCity}
            />
          </View>
          <View style={styles.halfSmall}>
            <Text style={styles.label}>{skipAddress ? 'UF' : 'UF *'}</Text>
            <AppTextInput
              style={styles.input}
              placeholder="UF"
              placeholderTextColor={colors.gray}
              value={state}
              onChangeText={setState}
              maxLength={2}
              autoCapitalize="characters"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Cadastrando...' : 'Cadastrar'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkButton} onPress={() => router.back()}>
          <Text style={styles.linkText}>Já tem conta? Entrar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  containerDisabled: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleDisabled: {
    ...typography.titleSmall,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  messageDisabled: {
    ...typography.body,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  backButton: {
    ...primaryButtonStyle,
    minWidth: 200,
  },
  backButtonText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  logoContainer: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: '100%', maxWidth: 240, height: 64 },
  subtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.md },
  error: { ...typography.bodySmall, color: colors.error, marginBottom: spacing.md },
  label: { ...typography.label, color: colors.gray, marginBottom: spacing.xs },
  section: { ...typography.section, color: colors.primary, marginTop: spacing.lg, marginBottom: spacing.md },
  hint: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.md },
  susNotice: {
    ...typography.bodySmall,
    color: '#8A5A00',
    backgroundColor: '#FFF4D6',
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    marginRight: spacing.sm,
    marginTop: 2,
  },
  termsText: {
    ...typography.caption,
    color: colors.gray,
    flex: 1,
  },
  termsLink: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  switchLabel: { ...typography.body, color: colors.text },
  profileTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  profileTypeChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  profileTypeChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  profileTypeChipText: { ...typography.caption, color: colors.text },
  profileTypeChipTextActive: { color: colors.onPrimary, fontWeight: '700' },
  input: { ...inputStyle, marginBottom: spacing.md },
  passwordRow: {
    ...inputStyle,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 0,
    color: colors.text,
  },
  passwordToggle: {
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top' },
  inputCep: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row2: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  halfSmall: { width: 80 },
  cepLoader: { marginBottom: spacing.md },
  button: { ...primaryButtonStyle, marginTop: spacing.sm },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { ...typography.button, color: colors.onPrimary },
  linkButton: { alignItems: 'center', marginTop: spacing.lg },
  linkText: { ...typography.body, color: colors.link, fontWeight: '600' },
});
