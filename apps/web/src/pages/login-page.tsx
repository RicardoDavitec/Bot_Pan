import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { resolvePostLoginRedirect } from '../lib/permissions';
import { uiGlyph } from '../lib/ui-glyphs';

export function LoginPage() {
  const { signIn, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(() => localStorage.getItem('admin_remember_email') ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(() => !!localStorage.getItem('admin_remember_email'));
  const [forgotOpen, setForgotOpen] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('admin_remember_email');
    if (saved) setEmail(saved);
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const loggedUser = await signIn(email.trim().toLowerCase(), password);
      if (rememberEmail) {
        localStorage.setItem('admin_remember_email', email);
      } else {
        localStorage.removeItem('admin_remember_email');
      }
      const from = (location.state as { from?: string } | null)?.from;
      const redirectTo = resolvePostLoginRedirect(loggedUser, from);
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

  async function postPublic(path: string, payload: Record<string, string>) {
    const response = await fetch(`/api${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => ({}))) as { message?: string | string[] };
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    if (!response.ok) throw new Error(message || 'Não foi possível concluir');
    return message ?? '';
  }

  function openForgot() {
    setForgotOpen((open) => !open);
    setIdentifier((current) => current || email.trim());
    setCodeSent(false);
    setCode('');
    setNewPassword('');
    setForgotMessage(null);
  }

  async function handleForgot(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setForgotMessage(null);
    setForgotLoading(true);
    try {
      if (!codeSent) {
        setForgotMessage(await postPublic('/auth/password/start', { identifier: identifier.trim() }));
        setCodeSent(true);
        return;
      }
      setForgotMessage(
        await postPublic('/auth/password/complete', { identifier: identifier.trim(), code: code.trim(), newPassword }),
      );
      setPassword('');
      setNewPassword('');
      setCode('');
      setCodeSent(false);
      setForgotOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível redefinir a senha');
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div className="public-card">
      <h2>Entrar</h2>
      <p>Safe Vida — area autenticada para usuarios e administradores.</p>
      <form className="form elemento" onSubmit={handleSubmit} data-maint-id="elogi1">
        <span className="maint-tag">elogi1</span>
        <label>
          E-mail, CPF ou telefone
          <input
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            type="text"
          />
        </label>
        <label>
          Senha
          <div className="input-with-icon">
            <input
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              type={showPassword ? 'text' : 'password'}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              tabIndex={-1}
            >
              {showPassword ? uiGlyph('passwordHide') : uiGlyph('passwordShow')}
            </button>
          </div>
        </label>
        <label className="remember-me-label">
          <input
            type="checkbox"
            checked={rememberEmail}
            onChange={(e) => setRememberEmail(e.target.checked)}
          />
          <span>Lembrar meu email</span>
        </label>
        {error ? <div className="alert alert-error">{error}</div> : null}
        {forgotMessage ? <div className="alert alert-success">{forgotMessage}</div> : null}
        <button className="btn btn-primary btn-full" disabled={loading} type="submit">
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        <button className="btn btn-ghost btn-full" type="button" onClick={openForgot}>
          Esqueci minha senha
        </button>
      </form>
      {forgotOpen ? (
        <form className="form elemento" onSubmit={handleForgot} data-maint-id="esque1">
          <span className="maint-tag">esque1</span>
          <p className="muted small">
            {codeSent
              ? 'Digite o código de 6 dígitos recebido por SMS e a nova senha (mínimo 8 caracteres).'
              : 'Informe o e-mail ou CPF do cadastro. Enviamos um código por SMS para o celular cadastrado.'}
          </p>
          <label>
            E-mail ou CPF
            <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required disabled={codeSent} />
          </label>
          {codeSent ? (
            <>
              <label>
                Código
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="\d{6}"
                />
              </label>
              <label>
                Nova senha
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </label>
            </>
          ) : null}
          <button className="btn btn-primary btn-full" disabled={forgotLoading} type="submit">
            {forgotLoading ? 'Enviando...' : codeSent ? 'Criar nova senha' : 'Enviar código'}
          </button>
          {codeSent ? (
            <button className="btn btn-ghost btn-full" type="button" onClick={() => setCodeSent(false)}>
              Pedir novo código
            </button>
          ) : null}
        </form>
      ) : null}
      <p className="public-nav">
        Não possui acesso? <Link to="/signup">Solicitar cadastro</Link>
      </p>
    </div>
  );
}
