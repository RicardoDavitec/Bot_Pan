import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

const EVENT_ID = /^[A-Za-z0-9-]{8,80}$/;

function androidAppIntent(id: string): string {
  return `intent://received/${id}#Intent;scheme=botaodopanico;end`;
}

export function AlertOpenPage() {
  const { id = '' } = useParams();
  const valid = EVENT_ID.test(id);

  useEffect(() => {
    if (!valid) return;
    if (!/Android/i.test(navigator.userAgent)) return;
    window.location.href = androidAppIntent(id);
  }, [id, valid]);

  if (!valid) {
    return (
      <main className="alert-open">
        <h1>Link inválido</h1>
        <p>Este endereço de alerta não é válido.</p>
        <Link className="btn btn-primary btn-full" to="/login">
          Ir para o login
        </Link>
      </main>
    );
  }

  return (
    <main className="alert-open">
      <h1>Alerta de emergência</h1>
      <p>
        Toque para abrir o VitaGuard neste alerta. Com o aplicativo fechado ou em segundo plano, ele
        volta para a frente.
      </p>
      <a className="btn btn-danger btn-full" href={androidAppIntent(id)}>
        Abrir no aplicativo
      </a>
      <Link className="btn btn-ghost btn-full" to={`/pwa/recebidos/${id}`}>
        Abrir no navegador
      </Link>
    </main>
  );
}
