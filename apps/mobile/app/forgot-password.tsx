import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppTextInput } from '@/components/AppTextInput';
import { auth } from '@/lib/api';
import { colors, spacing, radius, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

/** Esqueci a senha / reativar conta: e-mail ou CPF → código SMS → nova senha. */
export default function ForgotPasswordScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [identifier, setIdentifier] = useState(typeof params.email === 'string' ? params.email : '');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function sendCode() {
    Keyboard.dismiss();
    if (!identifier.trim()) {
      setError('Informe o e-mail ou CPF do cadastro.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await auth.passwordStart(identifier);
      setInfo(result.message);
      setCodeSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar o código');
    } finally {
      setLoading(false);
    }
  }

  async function submit() {
    Keyboard.dismiss();
    if (!/^\d{6}$/.test(code)) {
      setError('Digite o código de 6 dígitos recebido por SMS.');
      return;
    }
    if (password.length < 8) {
      setError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await auth.passwordComplete({ identifier, code, newPassword: password });
      const email = identifier.includes('@') ? identifier.trim() : '';
      router.replace({ pathname: '/login', params: { email, notice: 'password-reset' } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <Elemento className="elemento elemento-painel" data-maint-id="pessm1">
          <span className="maint-tag" style={marca.estilo}>pessm1</span>
        </Elemento>
        <Text style={styles.title}>Criar nova senha</Text>
        <Text style={styles.hint}>
          {codeSent
            ? 'Digite o código recebido por SMS e a nova senha. Conta cancelada volta a ficar ativa, com os contatos preservados.'
            : 'Informe o e-mail ou CPF do cadastro. Enviamos um código por SMS para o celular cadastrado.'}
        </Text>
        {info ? <Text style={styles.info}>{info}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppTextInput
          style={styles.input}
          placeholder="E-mail ou CPF"
          placeholderTextColor={colors.gray}
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          editable={!codeSent}
        />
        {codeSent ? (
          <>
            <AppTextInput
              style={styles.input}
              placeholder="Código de 6 dígitos"
              placeholderTextColor={colors.gray}
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={6}
            />
            <AppTextInput
              style={styles.input}
              placeholder="Nova senha (mín. 8)"
              placeholderTextColor={colors.gray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TouchableOpacity style={styles.button} onPress={() => void submit()} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? 'Salvando...' : 'Criar nova senha'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => {
                setCodeSent(false);
                setCode('');
                setInfo('');
              }}
            >
              <Text style={styles.linkText}>Pedir novo código</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.button} onPress={() => void sendCode()} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Enviando...' : 'Enviar código'}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  title: { ...typography.section, color: colors.text },
  hint: { ...typography.bodySmall, color: colors.gray },
  info: { ...typography.bodySmall, color: colors.text },
  error: { ...typography.bodySmall, color: colors.error },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.text,
  },
  button: { backgroundColor: colors.primary, borderRadius: radius.sm, padding: spacing.sm, alignItems: 'center' },
  buttonText: { ...typography.button, color: colors.onPrimary },
  linkButton: { alignItems: 'center', padding: spacing.sm },
  linkText: { ...typography.bodySmall, color: colors.link, fontWeight: '600' },
});
