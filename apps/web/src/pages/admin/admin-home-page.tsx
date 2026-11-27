import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { SamuCruActions } from '../../components/samu/samu-cru-actions';
import { uiGlyph } from '../../lib/ui-glyphs';

export function AdminHomePage() {
  const { user } = useAuth();

  return (
    <>
      <div className="page-header">
        <h2>Painel Administrativo Safe Vida</h2>
        <p>Bem-vindo, <strong>{user?.name}</strong>. Selecione uma área para continuar.</p>
      </div>
      <SamuCruActions />
      <div className="grid-cards">
        <Link to="/admin/config" className="nav-card elemento" data-maint-id="qconf1">
          <span className="maint-tag">qconf1</span>
          <span className="nav-card-icon">{uiGlyph('settings')}</span>
          <span className="nav-card-title">Configurações do Sistema</span>
          <span className="nav-card-desc">
            Gerencie parâmetros de tokens, expiração de senha e segurança.
          </span>
        </Link>
        <Link to="/admin/usuarios-pendentes" className="nav-card elemento" data-maint-id="qpend1">
          <span className="maint-tag">qpend1</span>
          <span className="nav-card-icon">{uiGlyph('users')}</span>
          <span className="nav-card-title">Usuários Pendentes</span>
          <span className="nav-card-desc">
            Aprove ou rejeite solicitações de acesso administrativo.
          </span>
        </Link>
        <Link to="/admin/acessos" className="nav-card elemento" data-maint-id="qaces1">
          <span className="maint-tag">qaces1</span>
          <span className="nav-card-icon">{uiGlyph('shield')}</span>
          <span className="nav-card-title">Acessos e Permissões</span>
          <span className="nav-card-desc">
            Defina perfis Master, Admin Pânico e Admin Saúde para administradores.
          </span>
        </Link>
        <Link to="/admin/usuarios" className="nav-card elemento" data-maint-id="qusua1">
          <span className="maint-tag">qusua1</span>
          <span className="nav-card-icon">{uiGlyph('records')}</span>
          <span className="nav-card-title">Usuários</span>
          <span className="nav-card-desc">
            Gerencie perfis, função, status e dispositivos vinculados.
          </span>
        </Link>
        <Link to="/admin/contatos" className="nav-card elemento" data-maint-id="qctat1">
          <span className="maint-tag">qctat1</span>
          <span className="nav-card-icon">{uiGlyph('contacts')}</span>
          <span className="nav-card-title">Contatos</span>
          <span className="nav-card-desc">
            Associe contatos de emergência a usuários selecionáveis.
          </span>
        </Link>
        <Link to="/admin/cuidadores" className="nav-card elemento" data-maint-id="qcuid1">
          <span className="maint-tag">qcuid1</span>
          <span className="nav-card-icon">{uiGlyph('caregiver')}</span>
          <span className="nav-card-title">Cuidadores</span>
          <span className="nav-card-desc">
            Cadastre cuidadores com horários semanais de atendimento.
          </span>
        </Link>
        <Link to="/admin/estacoes" className="nav-card elemento" data-maint-id="qesta1">
          <span className="maint-tag">qesta1</span>
          <span className="nav-card-icon">{uiGlyph('location')}</span>
          <span className="nav-card-title">Estações</span>
          <span className="nav-card-desc">
            Cadastre pontos fixos ou viaturas moveis para o mapa ao vivo.
          </span>
        </Link>
        <Link to="/admin/relatorios" className="nav-card elemento" data-maint-id="qrela1">
          <span className="maint-tag">qrela1</span>
          <span className="nav-card-icon">{uiGlyph('reports')}</span>
          <span className="nav-card-title">Relatórios Operacionais</span>
          <span className="nav-card-desc">
            Exiba e exporte logs de auditoria, eventos e notificações.
          </span>
        </Link>
        <Link to="/admin/distribuicao" className="nav-card elemento" data-maint-id="qdist1">
          <span className="maint-tag">qdist1</span>
          <span className="nav-card-icon">{uiGlyph('package')}</span>
          <span className="nav-card-title">Centro de Distribuição</span>
          <span className="nav-card-desc">
            Publique APK para usuários e arquive AAB/IPA para as lojas.
          </span>
        </Link>
        <Link to="/portal/app" className="nav-card elemento" data-maint-id="qdown1">
          <span className="maint-tag">qdown1</span>
          <span className="nav-card-icon">{uiGlyph('mobile')}</span>
          <span className="nav-card-title">Portal de Download (visão usuário)</span>
          <span className="nav-card-desc">
            Veja como titulares e contatos baixam o APK publicado.
          </span>
        </Link>
        <a href="/politicas/" className="nav-card elemento" data-maint-id="qpriv1" target="_blank" rel="noreferrer">
          <span className="maint-tag">qpriv1</span>
          <span className="nav-card-icon">{uiGlyph('docs')}</span>
          <span className="nav-card-title">Documentos de Privacidade</span>
          <span className="nav-card-desc">
            Acesse política de privacidade, exclusão de dados e padrões CSAE.
          </span>
        </a>
      </div>
    </>
  );
}
