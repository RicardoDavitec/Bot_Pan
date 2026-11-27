import AsyncStorage from '@react-native-async-storage/async-storage';

export const CHAVE_CODIGO = 'exibir-codigo-manutencao';

const ouvintes = new Set<(ligado: boolean) => void>();

export function assinarExibirCodigo(ouvinte: (ligado: boolean) => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export async function lerExibirCodigo() {
  const valor = await AsyncStorage.getItem(CHAVE_CODIGO);
  return valor === '1';
}

export async function gravarExibirCodigo(ligado: boolean) {
  await AsyncStorage.setItem(CHAVE_CODIGO, ligado ? '1' : '0');
  ouvintes.forEach((ouvinte) => ouvinte(ligado));
}

export function codigoDaAba(caminho: string) {
  if (caminho.includes('/profile')) return 'pmobp1';
  if (caminho.includes('/received')) return 'pmobr1';
  if (caminho.includes('/history')) return 'pmobh1';
  if (caminho.includes('/contacts')) return 'pmobc1';
  if (caminho.includes('/samu')) return 'pmobs1';
  if (caminho.includes('/support')) return 'pmobu1';
  if (caminho.endsWith('/index') || caminho.endsWith('/(tabs)') || caminho === '/' || caminho === '') return 'pmobi1';
  return null;
}
