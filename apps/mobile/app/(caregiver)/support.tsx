import { SupportPanel } from '@/components/SupportPanel';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function CaregiverSupportTab() {
  const marca = useMarcaManutencao();
  return (
    <>
      <Elemento className="elemento elemento-painel" data-maint-id="pcusu1">
        <span className="maint-tag" style={marca.estilo}>pcusu1</span>
      </Elemento>
      <SupportPanel />
    </>
  );
}
