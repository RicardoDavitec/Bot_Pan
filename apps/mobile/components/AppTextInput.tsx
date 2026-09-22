import { forwardRef, useEffect, useState } from 'react';
import { AppState, Platform, TextInput, type TextInputProps } from 'react-native';

/**
 * Remonta o campo ao voltar do segundo plano. No Android o IME fica mudo
 * depois de sair do app ou trocar de usuário se o TextInput antigo permanece.
 */
export const AppTextInput = forwardRef<TextInput, TextInputProps>(function AppTextInput(props, ref) {
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setEpoch((value) => value + 1);
    });
    return () => sub.remove();
  }, []);

  return (
    <TextInput
      {...props}
      key={epoch}
      ref={ref}
      showSoftInputOnFocus
      importantForAutofill="no"
    />
  );
});
