import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';

type ManualCard = {
  id: string;
  titulo: string;
  perfil: string;
  versao: string;
  href: string;
};

function matchesProfile(id: string, role?: string, service?: string | null): boolean {
  if (role === 'CUIDADOR') return id === 'cuidador';
  if (role === 'CONTATO') return id === 'contato-de-confianca';
  if (role === 'TITULAR' && service === 'HEALTH') return id === 'titular-saude';
  if (role === 'TITULAR' && service === 'BOTH') return id === 'titular-saude' || id === 'titular-panico';
  if (role === 'TITULAR') return id === 'titular-panico';
  return false;
}

/** Pagina publica Ajuda e Manuais (F1.S1.P9). Titulo neutro, sem noindex. */
export function HelpManualsPage() {
  const { user } = useAuth();
  const [cards, setCards] = useState<ManualCard[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Ajuda';
    void fetch('/manuais/index.json')
      .then(async (res) => {
        if (!res.ok) throw new Error('lista');
        const body = (await res.json()) as { manuais: ManualCard[] };
        setCards(body.manuais);
      })
      .catch(() => setError('Não foi possível carregar a lista de manuais.'));
  }, []);

  return (
    <section className="card" style={{ maxWidth: 720 }}>
      <h1>Ajuda e manuais</h1>
      <p>
        Escolha o guia do seu perfil. O aplicativo para Android é baixado depois do login,
        na página Download do App.
      </p>
      {error ? <p>{error}</p> : null}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {cards.map((card) => {
          const mine = matchesProfile(card.id, user?.role, user?.service);
          return (
            <li key={card.id} className="card" style={{ marginBottom: 12 }}>
              <strong>{card.titulo}</strong>
              <div className="muted">{card.perfil} · versão {card.versao}</div>
              {mine ? <div>Este é o guia da sua conta.</div> : null}
              <a href={card.href}>Abrir manual</a>
            </li>
          );
        })}
      </ul>
      <p>
        <Link to="/fale-conosco">Sugerir correção</Link>
      </p>
    </section>
  );
}
