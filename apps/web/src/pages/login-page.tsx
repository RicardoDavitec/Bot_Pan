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
    <div className="public-card">
      <h2>Entrar</h2>
      <p>Painel administrativo Safe Vida. Acesso restrito a perfis autorizados.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            type="email"
          />
        </label>
        <label>
          Senha
          <input
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            type="password"
          />
        </label>
        {error ? <div className="alert alert-error">{error}</div> : null}
        <button className="btn btn-primary btn-full" disabled={loading} type="submit">
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="public-nav">
        Não possui acesso? <Link to="/signup">Solicitar cadastro</Link>
      </p>
    </div>
  );
}
