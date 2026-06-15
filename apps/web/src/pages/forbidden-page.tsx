import { Link } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { hasCapability } from '../lib/permissions';

export function ForbiddenPage() {
  const { user } = useAuth();

  return (
    <section>
      <h2>Acesso negado (403)</h2>
      <p>Seu perfil nao possui permissao para acessar esta area.</p>
      {hasCapability(user, 'portal.access') && (
        <p>
          <Link to="/portal/app">Ir para o portal de download do app</Link>
        </p>
      )}
      <p>
        <Link to="/login">Voltar ao login</Link>
      </p>
    </section>
  );
}
