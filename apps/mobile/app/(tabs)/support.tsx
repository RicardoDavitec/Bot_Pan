import { Redirect } from 'expo-router';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

/** A aba Apoio foi absorvida por Pessoas. */
export default function SupportTab() {
  const marca = useMarcaManutencao();
  return (
    <Elemento className="elemento elemento-painel" data-maint-id="pmobu1">
      <span className="maint-tag" style={marca.estilo}>pmobu1</span>
      <Redirect href="/(tabs)/contacts" />
    </Elemento>
  );
}
