import { ReactNode, useEffect, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { assinarExibirCodigo, lerExibirCodigo } from '@/lib/maint-codigo';

export function useMarcaManutencao(): { ligado: boolean; estilo: never } {
  const [ligado, setLigado] = useState(false);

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

  return { ligado, estilo: (ligado ? estilos.visivel : estilos.oculta) as never };
}

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  className?: string;
  'data-maint-id'?: string;
};

/** Caixa com classe elemento. Os atributos de manutencao ficam no fonte e nao vao para a view nativa. */
export function Elemento({ children, style }: Props) {
  return <View style={style}>{children}</View>;
}

const estilos = StyleSheet.create({
  visivel: { fontSize: 11, color: '#5c6570', marginBottom: 2 },
  oculta: { height: 0, width: 0, opacity: 0, overflow: 'hidden' },
});
