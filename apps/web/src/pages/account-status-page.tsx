import { Link, useParams } from 'react-router-dom';

type StatusView = {
  title: string;
  message: string;
};

const statusMap: Record<string, StatusView> = {
  pendente: {
    title: 'Conta em análise',
    message: 'Sua solicitação foi recebida e aguarda aprovação de um Administrador Master.',
  },
  rejeitada: {
    title: 'Conta rejeitada',
    message: 'Sua solicitação foi rejeitada. Entre em contato com a administração para revisão.',
  },
  ativa: {
    title: 'Conta ativa',
    message: 'Sua conta está ativa. Utilize e-mail e senha para acessar o painel.',
  },
};

export function AccountStatusPage() {
  const { status = '' } = useParams();
  const view = statusMap[status] ?? {
    title: 'Status da conta',
    message: 'Não foi possível identificar o status informado.',
  };

  return (
    <section>
      <h2>{view.title}</h2>
      <p>{view.message}</p>
      <p>
        <Link to="/login">Voltar para login</Link>
      </p>
    </section>
  );
}
