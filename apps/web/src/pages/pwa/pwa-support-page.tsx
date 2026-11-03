import { Link } from 'react-router-dom';

/** Destino da aba Apoio. A lista de vinculos entra na F2.S107. */
export function PwaSupportPage() {
  return (
    <section>
      <header className="page-header">
        <h1>Quem eu apoio</h1>
        <p className="muted">Convites pendentes ficam em Contatos.</p>
      </header>
      <div className="card">
        <Link className="pwa-back" to="/pwa/convites">
          Abrir convites
        </Link>
      </div>
    </section>
  );
}
