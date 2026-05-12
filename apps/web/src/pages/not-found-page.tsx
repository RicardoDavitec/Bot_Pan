import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section>
      <h2>Página não encontrada</h2>
      <p>O endereço informado não corresponde a uma página disponível no painel Safe Vida.</p>
      <Link to="/login">Ir para o login</Link>
    </section>
  );
}
