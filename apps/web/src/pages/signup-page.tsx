import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

function maskBrazilPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function SignupPage() {
  const { signUp, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<'PANIC' | 'HEALTH' | 'BOTH'>('PANIC');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setError('Informe o telefone celular com DDD.');
      return;
    }
    try {
      const result = await signUp({
        name,
        email: email.trim().toLowerCase(),
        cpf: cpf.replace(/\D/g, ''),
        phone: phoneDigits,
        service,
        password,
        registrationSource: 'SELF_REGISTERED',
      });
      if (result.accountStatus === 'PENDING' || /pendente/i.test(result.message ?? '')) {
        setMessage('Solicitação enviada. Após aprovação, faça login para acessar o portal em /portal/app.');
      } else {
        setMessage('Cadastro ativo. Faça login para acessar o portal em /portal/app.');
      }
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
          Telefone celular
          <input
            autoComplete="tel"
            inputMode="tel"
            placeholder="(16) 99999-9999"
            value={phone}
            onChange={(e) => setPhone(maskBrazilPhone(e.target.value))}
            required
          />
        </label>
        <label>
          Perfil
          <select value={service} onChange={(e) => setService(e.target.value as 'PANIC' | 'HEALTH' | 'BOTH')} required>
            <option value="PANIC">Usuário pânico</option>
            <option value="HEALTH">Usuário saúde</option>
            <option value="BOTH">Usuário pânico &amp; Saúde</option>
          </select>
          <span className="muted small">
            A escolha do perfil é apenas preferencial e poderá ser definida pelos agentes operadores. Demais perfis, cadastro apenas interno por administradores do sistema.
          </span>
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
