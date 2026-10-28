import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';

/** Shell autenticada S1.P3 — nucleo panico entra em S2. */
export function PwaHomePage() {
  const { user } = useAuth();

  return (
    <section className="pwa-home">
      <header className="page-header">
        <h1>VitaGuard (web)</h1>
        <p className="muted">
          Sessão ativa{user ? ` como ${user.name}` : ''}. O disparo e o reconhecimento de alertas
          entram na próxima entrega (S2).
        </p>
      </header>

      <div className="card">
        <h2>Próximos passos nesta versão</h2>
        <ul>
          <li>Disparar e encerrar pedido de socorro</li>
          <li>Ver alertas recebidos e reconhecer</li>
          <li>Convites de contatos</li>
        </ul>
        <p className="muted">
          No Android, prefira o aplicativo completo:{' '}
          <Link to="/portal/app">baixar APK</Link>.
        </p>
      </div>
    </section>
  );
}
