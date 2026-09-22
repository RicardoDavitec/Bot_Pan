import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppTextInput } from '@/components/AppTextInput';
import { auth } from '@/lib/api';
import { colors, spacing, radius, typography } from '@/lib/theme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    Keyboard.dismiss();
    if (password.length < 8) {
      setError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await auth.forgotPassword({ email, cpf, password });
      router.replace({ pathname: '/login', params: { email: email.trim(), notice: 'password-reset' } });
      void result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <Text style={styles.title}>Criar nova senha</Text>
        <Text style={styles.hint}>Informe o e-mail e o CPF do cadastro. A senha nova passa a valer na hora.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <AppTextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor={colors.gray}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <AppTextInput
          style={styles.input}
          placeholder="CPF"
          placeholderTextColor={colors.gray}
          value={cpf}
          onChangeText={setCpf}
          keyboardType="number-pad"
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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  title: { ...typography.section, color: colors.text },
  hint: { ...typography.bodySmall, color: colors.gray },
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
});
