import { Navigate } from 'react-router-dom';

/** Rota legada /pwa/convites → Contatos (F2.S107.P2). */
export function PwaInvitesPage() {
  return <Navigate to="/pwa/contatos" replace />;
}
