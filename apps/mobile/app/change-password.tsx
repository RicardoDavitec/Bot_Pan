import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { AppTextInput } from '@/components/AppTextInput';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { auth, setToken, type User } from '@/lib/api';
import { getStoredUser } from '@/lib/storage';
import { resolvePostAuthRoute } from '@/lib/user-profile';
import { colors, spacing, typography, inputStyle, primaryButtonStyle, radius } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function ChangePasswordScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    Keyboard.dismiss();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Preencha todos os campos.');
      return;
    }
    if (newPassword.length < 8) {
      setError('A nova senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('A confirmação da senha não confere.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await auth.changePassword({ currentPassword, newPassword });
      const rawUser = await getStoredUser();
      const user = rawUser ? (JSON.parse(rawUser) as User) : null;
      if (user) {
        router.replace(await resolvePostAuthRoute(user));
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
    >
      <View style={styles.content}>
        <Elemento className="elemento elemento-painel" data-maint-id="psenm1">
          <span className="maint-tag" style={marca.estilo}>psenm1</span>
        </Elemento>
        <Text style={styles.title}>Defina sua nova senha</Text>
        <Text style={styles.subtitle}>
          Para continuar, altere a senha inicial recebida como convidado.
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.passwordRow}>
          <AppTextInput
            style={styles.passwordInput}
            placeholder="Senha atual"
            placeholderTextColor={colors.gray}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry={!showCurrent}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowCurrent((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={showCurrent ? 'Ocultar senha atual' : 'Mostrar senha atual'}
          >
            <Ionicons name={showCurrent ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.gray} />
          </TouchableOpacity>
        </View>

        <View style={styles.passwordRow}>
          <AppTextInput
            style={styles.passwordInput}
            placeholder="Nova senha"
            placeholderTextColor={colors.gray}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showNew}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowNew((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={showNew ? 'Ocultar nova senha' : 'Mostrar nova senha'}
          >
            <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.gray} />
          </TouchableOpacity>
        </View>

        <View style={styles.passwordRow}>
          <AppTextInput
            style={styles.passwordInput}
            placeholder="Confirmar nova senha"
            placeholderTextColor={colors.gray}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirm}
          />
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setShowConfirm((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={showConfirm ? 'Ocultar confirmação da senha' : 'Mostrar confirmação da senha'}
          >
            <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.gray} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Salvando...' : 'Salvar nova senha'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    ...typography.titleSmall,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    marginBottom: spacing.lg,
  },
  error: {
    ...typography.bodySmall,
    color: colors.error,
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
});
