import { Link } from 'react-router-dom';
import { PwaPushOptIn } from '../../components/pwa/pwa-push-opt-in';
import { PwaSafariGuide } from '../../components/pwa/pwa-safari-guide';
import { PWA_CIENCIA_LIMITACOES } from '../../lib/install-target';

export function PwaInstallPage() {
  return (
    <section>
      <header className="page-header">
        <p>
          <Link className="pwa-back" to="/pwa">← Voltar</Link>
        </p>
        <h1>Instalar e notificações</h1>
        <p className="muted">{PWA_CIENCIA_LIMITACOES}</p>
      </header>

      <PwaSafariGuide />
      <PwaPushOptIn />

      <p>
        <Link to="/portal/app">Abrir página de instalação do portal</Link>
      </p>
    </section>
  );
}
