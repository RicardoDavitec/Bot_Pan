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
      await signUp({ name, email, cpf, password, registrationSource: 'SELF_REGISTERED' });
      setMessage('Cadastro enviado. Aguarde aprovacao do administrador master.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha no cadastro');
    }
  }

  return (
    <section>
      <h2>Cadastro</h2>
      <p>Solicite seu acesso administrativo. A conta pode ficar pendente de aprovacao.</p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" />
        </label>
        <label>
          CPF (11 digitos)
          <input value={cpf} onChange={(e) => setCpf(e.target.value)} required pattern="\d{11}" />
        </label>
        <label>
          Senha
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            type="password"
          />
        </label>
        {message ? <p className="ok">{message}</p> : null}
        {error ? <p className="error">{error}</p> : null}
        <button disabled={loading} type="submit">
          {loading ? 'Enviando...' : 'Solicitar cadastro'}
        </button>
      </form>
      <p>
        Ja possui conta? <Link to="/login">Voltar para login</Link>
      </p>
      <footer>
        <Link to="/politicas">Politicas de privacidade</Link>
        {' · '}
        <Link to="/termos">Termos de uso</Link>
      </footer>
    </section>
  );
}
