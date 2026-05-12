import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section>
      <h2>Pagina nao encontrada</h2>
      <Link to="/login">Ir para login</Link>
    </section>
  );
}
