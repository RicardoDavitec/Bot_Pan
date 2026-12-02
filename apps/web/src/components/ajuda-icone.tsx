import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { useCoverageCapabilities } from '../hooks/use-coverage-capabilities';
import type { CoverageCapabilitiesFlags } from '../lib/coverage-capabilities';
import { readPwaCamouflageEnabled } from '../lib/pwa-camouflage';
import catalogo from '../ajuda/catalogo.json';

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

/** Ajuda contextual (F1.S1.P12). Some se a capability da tela estiver desligada. */
export function AjudaIcone({
  id,
  capability,
  respeitarCamuflagem = false,
}: {
  id: string;
  capability?: CapabilityChave;
  respeitarCamuflagem?: boolean;
}) {
  const item = ITENS.find((entry) => entry.id === id);
  const { accessToken } = useAuth();
  const { data } = useCoverageCapabilities(capability ? accessToken ?? null : null);
  const [aberto, setAberto] = useState(false);
  const [camuflado, setCamuflado] = useState(() => respeitarCamuflagem && readPwaCamouflageEnabled());
  const painelId = useId();

  useEffect(() => {
    if (!respeitarCamuflagem) return undefined;
    const sync = () => setCamuflado(readPwaCamouflageEnabled());
    window.addEventListener('pwa-camouflage-changed', sync);
    return () => window.removeEventListener('pwa-camouflage-changed', sync);
  }, [respeitarCamuflagem]);

  if (!item || camuflado) return null;
  if (capability) {
    const flags = data.capabilities as CoverageCapabilitiesFlags;
    if (!flags[capability]) return null;
  }

  const href = item.manual === 'operador'
    ? `/admin/ajuda#${item.ancora}`
    : `/manuais/${item.manual}.html#${item.ancora}`;
  const linkInterno = href.startsWith('/admin');
  return (
    <span className="ajuda-icone elemento" data-maint-id="cajda1">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={painelId}
        aria-label="Ajuda"
        onClick={() => setAberto((valor) => !valor)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setAberto(false);
        }}
      >
        ?
      </button>
      <span className="maint-tag">cajda1</span>
      {aberto ? (
        <span id={painelId} role="note">
          {textoPlano(item.texto)}{' '}
          {linkInterno ? <Link to={href}>Saiba mais</Link> : <a href={href}>Saiba mais</a>}
        </span>
      ) : null}
    </span>
  );
}
