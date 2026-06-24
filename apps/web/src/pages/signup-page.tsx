import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

export function SignupPage() {
  const { signUp, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await signUp({
        name,
        email: email.trim().toLowerCase(),
        cpf: cpf.replace(/\D/g, ''),
        password,
        registrationSource: 'SELF_REGISTERED',
      });
      setMessage('Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha no cadastro');
    }
  }

  return (
    <div className="public-card">
      <h2>Solicitar Acesso</h2>
      <p>Preencha os dados para solicitar acesso ao portal web (download do app e documentos).</p>
      <p className="muted small">
        Acesso administrativo (painel de operação) é concedido separadamente por um Administrador Master.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Nome completo
          <input
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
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
          CPF (somente números)
          <input
            inputMode="numeric"
            maxLength={11}
            pattern="\d{11}"
            placeholder="00000000000"
            value={cpf}
            onChange={(e) => setCpf(e.target.value)}
            required
          />
        </label>
        <label>
          Senha
          <input
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            type="password"
          />
        </label>
        {message ? <div className="alert alert-ok">{message}</div> : null}
        {error ? <div className="alert alert-error">{error}</div> : null}
        <button className="btn btn-primary btn-full" disabled={loading} type="submit">
          {loading ? 'Enviando...' : 'Solicitar cadastro'}
        </button>
      </form>
      <p className="public-nav">
        Já possui conta? <Link to="/login">Voltar para login</Link>
      </p>
    </div>
  );
}
