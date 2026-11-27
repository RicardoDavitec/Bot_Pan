import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePathname } from 'expo-router';
import { assinarExibirCodigo, codigoDaAba, lerExibirCodigo } from '@/lib/maint-codigo';

export function CodigoAba() {
  const caminho = usePathname();
  const [ligado, setLigado] = useState(false);
  const codigo = codigoDaAba(caminho);

  useEffect(() => {
    let ativo = true;
    void lerExibirCodigo().then((valor) => {
      if (ativo) setLigado(valor);
    });
    const cancelar = assinarExibirCodigo((valor) => {
      if (ativo) setLigado(valor);
    });
    return () => {
      ativo = false;
      cancelar();
    };
  }, []);

  if (!ligado || !codigo) return null;

  return (
    <View pointerEvents="none" style={estilos.caixa}>
      <Text style={estilos.codigo}>{codigo}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    position: 'absolute',
    left: 8,
    bottom: 72,
  },
  codigo: {
    fontSize: 12,
  },
});
