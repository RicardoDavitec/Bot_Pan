import { usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { codigoDaAba } from '@/lib/maint-codigo';

/** Codigo do painel no canto inferior esquerdo. O data-maint-id fica literal para a varredura. */
export function CodigoAba() {
  const caminho = usePathname();
  const codigo = codigoDaAba(caminho);
  const marca = useMarcaManutencao();

  if (!marca.ligado || !codigo) return null;

  return (
    <View pointerEvents="none" style={estilos.ancora}>
      {codigo === 'pmobi1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobi1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobi1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobc1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobc1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobc1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobh1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobh1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobh1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobr1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobr1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobr1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobp1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobp1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobp1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobs1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobs1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobs1</span>
        </Elemento>
      ) : null}
      {codigo === 'pmobu1' ? (
        <Elemento className="elemento elemento-painel" data-maint-id="pmobu1" style={estilos.caixa}>
          <span className="maint-tag" style={marca.estilo}>pmobu1</span>
        </Elemento>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  ancora: {
    position: 'absolute',
    left: 8,
    bottom: 72,
  },
  caixa: {},
});
