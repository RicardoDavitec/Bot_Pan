import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <section>
      <h2>Acesso negado (403)</h2>
      <p>Seu perfil não possui permissão para acessar esta área.</p>
      <Link to="/login">Voltar ao login</Link>
    </section>
  );
}
