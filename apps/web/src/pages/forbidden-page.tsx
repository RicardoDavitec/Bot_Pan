import { Link } from 'react-router-dom';

export function ForbiddenPage() {
  return (
    <section>
      <h2>Acesso negado (403)</h2>
      <p>Seu perfil nao possui permissao para esta rota.</p>
      <Link to="/login">Voltar para login</Link>
    </section>
  );
}
