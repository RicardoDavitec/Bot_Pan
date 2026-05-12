import { FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

export function LoginPage() {
  const { signIn, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await signIn(email, password);
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/admin';
      navigate(redirectTo, { replace: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Falha no login';
      const normalized = message.toLowerCase();

      if (normalized.includes('pendente')) {
        navigate('/conta-status/pendente', { replace: true });
        return;
      }

      if (normalized.includes('rejeitada')) {
        navigate('/conta-status/rejeitada', { replace: true });
        return;
      }

      setError(message);
    }
  }

  return (
    <section>
      <h2>Entrar</h2>
      <p>Area administrativa protegida por autenticacao.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
        </label>
        <label>
          Senha
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            type="password"
          />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button disabled={loading} type="submit">
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p>
        Nao possui conta? <Link to="/signup">Solicitar cadastro</Link>
      </p>
      <footer>
        <Link to="/politicas">Politicas de privacidade</Link>
        {' · '}
        <Link to="/termos">Termos de uso</Link>
      </footer>
    </section>
  );
}
