import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { resolvePostLoginRedirect } from '../lib/permissions';

/** Troca obrigatória da senha temporária definida pelo operador. */
export function ChangePasswordPage() {
  const { user, apiClient, reloadUser, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError('A confirmação não confere com a nova senha.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('A nova senha deve ser diferente da senha temporária.');
      return;
    }
    setSaving(true);
    try {
      await apiClient.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      await reloadUser();
      const from = (location.state as { from?: string } | null)?.from;
      navigate(resolvePostLoginRedirect(user!, from), { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível alterar a senha');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="public-card">
      <h2>Definir nova senha</h2>
      <p>Sua senha atual é temporária. Defina uma senha pessoal para continuar.</p>
      <form className="form elemento" onSubmit={handleSubmit} data-maint-id="esenh1">
        <span className="maint-tag">esenh1</span>
        <label>
          Senha temporária
          <input
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>
        <label>
          Nova senha
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
        </label>
        <label>
          Confirmar nova senha
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
          />
        </label>
        {error ? <div className="alert alert-error">{error}</div> : null}
        <button className="btn btn-primary btn-full" disabled={saving} type="submit">
          {saving ? 'Salvando...' : 'Salvar nova senha'}
        </button>
        <button className="btn btn-ghost btn-full" type="button" onClick={() => void signOut()}>
          Sair
        </button>
      </form>
    </div>
  );
}
