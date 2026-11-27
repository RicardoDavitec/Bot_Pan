import { FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

function maskBrazilPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

type SignupProfile = 'TITULAR_PANIC' | 'TITULAR_HEALTH' | 'TITULAR_BOTH' | 'CONTATO' | 'CUIDADOR';

const SIGNUP_PROFILES: { value: SignupProfile; label: string; hint: string }[] = [
  { value: 'TITULAR_PANIC', label: 'Usuário pânico', hint: 'Aciona o botão do pânico e cadastra contatos de emergência.' },
  { value: 'TITULAR_HEALTH', label: 'Usuário saúde', hint: 'Aciona alerta de saúde e pede atendimento SAMU.' },
  { value: 'TITULAR_BOTH', label: 'Usuário pânico & saúde', hint: 'Pânico e saúde no mesmo cadastro.' },
  { value: 'CONTATO', label: 'Contato', hint: 'Recebe os alertas dos titulares que o convidarem como contato.' },
  { value: 'CUIDADOR', label: 'Cuidador', hint: 'Atende titulares do serviço saúde.' },
];

function profilePayload(profile: SignupProfile): { profileType: 'TITULAR' | 'CONTATO' | 'CUIDADOR'; service?: 'PANIC' | 'HEALTH' | 'BOTH' } {
  switch (profile) {
    case 'TITULAR_PANIC':
      return { profileType: 'TITULAR', service: 'PANIC' };
    case 'TITULAR_HEALTH':
      return { profileType: 'TITULAR', service: 'HEALTH' };
    case 'TITULAR_BOTH':
      return { profileType: 'TITULAR', service: 'BOTH' };
    default:
      return { profileType: profile };
  }
}

function initialProfile(param: string | null): SignupProfile {
  const upper = param?.toUpperCase();
  return SIGNUP_PROFILES.some((p) => p.value === upper) ? (upper as SignupProfile) : 'TITULAR_PANIC';
}

export function SignupPage() {
  const { signUp, loading } = useAuth();
  const [params] = useSearchParams();
  const inviteCode = params.get('convite')?.trim() || '';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [profile, setProfile] = useState<SignupProfile>(() => initialProfile(params.get('perfil')));
  const [justification, setJustification] = useState('');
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
        ...profilePayload(profile),
        signupJustification: justification.trim() || undefined,
        inviteCode: inviteCode || undefined,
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

  const selected = SIGNUP_PROFILES.find((p) => p.value === profile);

  return (
    <div className="public-card">
      <h2>Solicitar cadastro</h2>
      <p>Preencha os dados para solicitar acesso ao portal web (download do app e documentos).</p>
      {inviteCode ? (
        <div className="alert alert-ok">Você recebeu um convite. Após o cadastro, aceite o vínculo no aplicativo.</div>
      ) : null}
      <p className="muted small">
        Acesso administrativo (painel de operação) é concedido separadamente por um Administrador Master.
      </p>
      <form className="form elemento" onSubmit={handleSubmit} data-maint-id="ecada1">
        <span className="maint-tag">ecada1</span>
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
          <select value={profile} onChange={(e) => setProfile(e.target.value as SignupProfile)} required>
            {SIGNUP_PROFILES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <span className="muted small">
            {selected?.hint} O perfil pedido pode ser ajustado pelos agentes operadores na aprovação.
          </span>
        </label>
        <label>
          Justificativa
          <textarea
            maxLength={500}
            rows={3}
            placeholder="Por que você precisa do acesso (ex.: indicação da UBS, CRAS, delegacia)"
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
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
