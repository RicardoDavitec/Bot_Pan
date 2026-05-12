import { Link, useParams } from 'react-router-dom';

type StatusView = {
  title: string;
  message: string;
};

const statusMap: Record<string, StatusView> = {
  pendente: {
    title: 'Conta pendente',
    message: 'Seu cadastro foi recebido e aguarda aprovacao de um ADMIN_MASTER.',
  },
  rejeitada: {
    title: 'Conta rejeitada',
    message: 'Seu cadastro foi rejeitado. Entre em contato com a administracao para revisao.',
  },
  ativa: {
    title: 'Conta ativa',
    message: 'Sua conta esta ativa. Voce pode acessar com email e senha na tela de login.',
  },
};

export function AccountStatusPage() {
  const { status = '' } = useParams();
  const view = statusMap[status] ?? {
    title: 'Status de conta',
    message: 'Nao foi possivel identificar o status da conta.',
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
