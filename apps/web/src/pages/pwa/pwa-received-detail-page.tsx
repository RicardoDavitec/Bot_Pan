import { Navigate, useParams } from 'react-router-dom';

/** Deep-link legado: detalhe embutido em Alertas recebidos. */
export function PwaReceivedDetailPage() {
  const { id } = useParams();
  return <Navigate to="/pwa/recebidos" replace state={id ? { focusEventId: id } : undefined} />;
}
