import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';

export function AdminHomePage() {
  const { user, signOut } = useAuth();

  return (
    <section>
      <h2>Painel Administrativo</h2>
      <p>Usuario autenticado: {user?.name} ({user?.role})</p>
      <div className="row">
        <Link to="/admin/config">Abrir configuracoes</Link>
        <Link to="/admin/usuarios-pendentes">Usuarios pendentes</Link>
        <button onClick={() => void signOut()} type="button">
          Sair
        </button>
      </div>
    </section>
  );
}
