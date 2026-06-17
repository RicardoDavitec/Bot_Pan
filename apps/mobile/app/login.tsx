import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { auth, setToken, panicEvents, devices } from '@/lib/api';
import { setStoredToken, setStoredRefreshToken, setStoredUser } from '@/lib/storage';
import { registerPushTokenIfPossible } from '@/lib/push-notifications';
import { bootstrapEmergencyNotifications } from '@/lib/panic-notification';
import {
  isContactOnlyUser,
  markUserAsAlertRecipient,
} from '@/lib/alert-poll-policy';
import {
  buildDeviceIdentifier,
  getAppVersion,
  getDeviceName,
  getDevicePlatform,
  setDeviceSigninToken,
} from '@/lib/device-signin';
import { ENABLE_REGISTRATION } from '@/lib/feature-flags';
import { colors, spacing, radius, typography, cardStyle, inputStyle, primaryButtonStyle } from '@/lib/theme';
import { getDisguiseMode, getHealthModeEnabled, getHealthRiskProfile } from '@/lib/settings';

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; notice?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('@panico_terms_accepted')
      .then((v) => setTermsAccepted(v === '1'))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof params.email === 'string' && params.email.trim()) {
      setEmail(params.email.trim());
    }

    if (params.notice === 'pending') {
      setNotice('Cadastro recebido. Aguarde aprovação administrativa para entrar.');
    } else if (params.notice === 'resignup-required') {
      setNotice('Este dispositivo foi desvinculado. Faça um novo cadastro para voltar a usar neste aparelho.');
    } else {
      setNotice('');
    }
  }, [params.email, params.notice]);

  async function handleLogin() {
    Keyboard.dismiss();
    if (!termsAccepted) {
      setError('Você precisa aceitar os termos de uso para continuar.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { access_token, refresh_token, mustChangePassword, user } = await auth.login(
        email.trim(),
        password,
      );
      setToken(access_token);
      await setStoredToken(access_token);
      if (refresh_token) await setStoredRefreshToken(refresh_token);
      await setStoredUser(JSON.stringify(user));

      if (mustChangePassword) {
        router.replace('/change-password');
        return;
      }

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
      bootstrapEmergencyNotifications().catch(() => {});
      if (isContactOnlyUser(user)) {
        markUserAsAlertRecipient().catch(() => {});
      }
      // Após login, se houver alertas abertos, abrir a lista de alertas (não o detalhe)
      // para preservar navegação e evitar ficar preso em evento antigo sem botão de retorno.
      try {
        const received = await panicEvents.received();
        const openAlerts = received.filter((ev) => ev.status === 'OPEN');
        if (openAlerts.length > 0) {
          markUserAsAlertRecipient().catch(() => {});
          router.replace('/(tabs)/received');
        } else {
          router.replace('/(tabs)');
        }
      } catch {
        router.replace('/(tabs)');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('../assets/logo-prefeitura-franca.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Prefeitura de Franca"
          />
        </View>
        <Text style={styles.title}>Assistência em Saúde</Text>
        <Text style={styles.subtitle}>Entre com sua conta para acessar o atendimento</Text>

        <View style={styles.card}>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor={colors.gray}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={styles.passwordRow}>
            <TextInput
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
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Entrando...' : 'Entrar'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => {
              const next = !termsAccepted;
              setTermsAccepted(next);
              AsyncStorage.setItem('@panico_terms_accepted', next ? '1' : '0').catch(() => {});
            }}
          >
            <View
              style={[
                styles.checkbox,
                { backgroundColor: termsAccepted ? colors.primary : 'transparent', borderColor: colors.primary },
              ]}
            />
            <Text style={styles.termsText}>
              Li e aceito os termos de uso, incluindo a gravação de voz e o uso da minha localização em caso de emergência.
            </Text>
          </TouchableOpacity>
        </View>

        {ENABLE_REGISTRATION ? (
          <TouchableOpacity style={styles.registerLink} onPress={() => router.push('/register')}>
            <Text style={styles.registerLinkText}>Não tem conta? Cadastre-se</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.xl * 2,
    justifyContent: 'center',
    minHeight: '100%',
  },
  logoContainer: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: '100%',
    maxWidth: 280,
    height: 72,
  },
  title: {
    ...typography.titleSmall,
    color: colors.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  card: {
    ...cardStyle,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  error: {
    ...typography.bodySmall,
    color: colors.error,
    marginBottom: spacing.md,
  },
  notice: {
    ...typography.bodySmall,
    color: colors.primary,
    marginBottom: spacing.md,
    backgroundColor: 'rgba(0, 91, 187, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 91, 187, 0.2)',
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  input: {
    ...inputStyle,
    marginBottom: spacing.md,
  },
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
  button: {
    ...primaryButtonStyle,
    marginTop: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    ...typography.button,
    color: colors.onPrimary,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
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
  registerLink: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  registerLinkText: {
    ...typography.body,
    color: colors.link,
    fontWeight: '600',
  },
});
