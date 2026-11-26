import { useEffect, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import catalogo from '@/lib/ajuda-catalogo.json';
import { readCachedCoverage, type CoverageCapabilitiesFlags } from '@/lib/coverage-capabilities';
import { getDisguiseMode } from '@/lib/settings';

type CapabilityChave = 'panic' | 'camouflage' | 'chat' | 'health' | 'samu';

type Item = {
  id: string;
  texto: string;
  manual: string;
  ancora: string;
};

const ITENS = catalogo.itens as Item[];

function textoPlano(texto: string): string {
  return texto.split('*').join('');
}

/** Ajuda contextual offline (F1.S1.P13). O texto vem do catálogo embutido. */
export function AjudaIcone({
  id,
  capability,
  respeitarCamuflagem = true,
}: {
  id: string;
  capability?: CapabilityChave;
  respeitarCamuflagem?: boolean;
}) {
  const item = ITENS.find((entry) => entry.id === id);
  const [aberto, setAberto] = useState(false);
  const [camuflado, setCamuflado] = useState(false);
  const [capOn, setCapOn] = useState(capability !== 'samu');

  useEffect(() => {
    let ativo = true;
    if (respeitarCamuflagem) {
      void getDisguiseMode()
        .then((valor) => {
          if (ativo) setCamuflado(valor);
        })
        .catch(() => {});
    }
    if (capability) {
      void readCachedCoverage()
        .then((cobertura) => {
          if (!ativo) return;
          const flags = cobertura.capabilities as CoverageCapabilitiesFlags;
          setCapOn(Boolean(flags[capability]));
        })
        .catch(() => {});
    }
    return () => {
      ativo = false;
    };
  }, [capability, respeitarCamuflagem]);

  if (!item || camuflado || (capability && !capOn)) return null;

  const href = `https://panico.franca.sp.gov.br/manuais/${item.manual}.html#${item.ancora}`;
  return (
    <View style={{ marginVertical: 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ajuda"
        accessibilityState={{ expanded: aberto }}
        onPress={() => setAberto((valor) => !valor)}
        style={{ minWidth: 32, minHeight: 32, justifyContent: 'center' }}
      >
        <Text>?</Text>
      </Pressable>
      {aberto ? (
        <View>
          <Text>{textoPlano(item.texto)}</Text>
          <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(href)}>
            <Text>Saiba mais</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
