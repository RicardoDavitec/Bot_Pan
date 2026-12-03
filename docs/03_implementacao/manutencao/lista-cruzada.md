# Lista cruzada dos códigos de manutenção

Cada linha liga um código do [inventário](inventario.md) ao arquivo que implementa o elemento e ao que esse trecho faz. A marca de painel (`p…`) é aplicada em [`main.tsx`](../../../apps/web/src/main.tsx), na função `comCodigo`. Nos demais elementos web, a marca é o atributo `data-maint-id` no próprio arquivo. No aplicativo, a etiqueta fica no conteúdo do elemento. O interruptor de Configurações, lido por [`maint-codigo.ts`](../../../apps/mobile/lib/maint-codigo.ts), liga e desliga a exibição.

## Painéis

Telas com rota. A coluna Arquivo é a página. A marca está sempre em `main.tsx`.

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| plogi1 | Entrar | [login-page.tsx](../../../apps/web/src/pages/login-page.tsx) | Autentica e-mail e senha e abre a sessão. |
| pcada1 | Solicitar cadastro | [signup-page.tsx](../../../apps/web/src/pages/signup-page.tsx) | Recebe a solicitação de cadastro. |
| psenh1 | Definir nova senha | [change-password-page.tsx](../../../apps/web/src/pages/change-password-page.tsx) | Troca a senha temporária definida pelo operador. |
| pfale1 | Fale conosco | [feedback-page.tsx](../../../apps/web/src/pages/public/feedback-page.tsx) | Envia a mensagem pública de contato. |
| pajud1 | Ajuda pública | [help-manuals-page.tsx](../../../apps/web/src/pages/public/help-manuals-page.tsx) | Lista os manuais do perfil. |
| ppoli1 | Políticas públicas | [policies-page.tsx](../../../apps/web/src/pages/public/policies-page.tsx) | Aponta privacidade, exclusão de dados e CSAE. |
| pterm1 | Termos | [terms-page.tsx](../../../apps/web/src/pages/public/terms-page.tsx) | Aponta a página pública de termos. |
| pstat1 | Status da conta | [account-status-page.tsx](../../../apps/web/src/pages/account-status-page.tsx) | Informa se a conta está em análise, rejeitada ou ativa. |
| pneg1 | Acesso negado | [forbidden-page.tsx](../../../apps/web/src/pages/forbidden-page.tsx) | Informa que a rota não é permitida para a sessão. |
| pmapa1 | Mapa ao vivo | [events-map-page.tsx](../../../apps/web/src/pages/admin/events-map-page.tsx) | Mostra os eventos no mapa e abre reconhecimento e detalhe do usuário. |
| phome1 | Painel administrativo | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Grade de atalhos do painel. |
| pconf1 | Configurações do sistema | [admin-config-page.tsx](../../../apps/web/src/pages/admin/admin-config-page.tsx) | Monta a tela. Os cartões estão em [config.tsx](../../../apps/web/src/admin/config.tsx). |
| psobr1 | Sobre | [admin-about-page.tsx](../../../apps/web/src/pages/admin/admin-about-page.tsx) | Mostra versão e créditos do painel e do aplicativo. |
| pajud2 | Ajuda do operador | [admin-help-page.tsx](../../../apps/web/src/pages/admin/admin-help-page.tsx) | Embute o manual do operador. |
| ppend1 | Usuários pendentes | [pending-users-page.tsx](../../../apps/web/src/pages/admin/pending-users-page.tsx) | Aprova ou recusa solicitações de acesso. |
| pacs1 | Acessos | [admin-access-page.tsx](../../../apps/web/src/pages/admin/admin-access-page.tsx) | Define perfil e permissão dos administradores. |
| pusua1 | Usuários | [admin-users-page.tsx](../../../apps/web/src/pages/admin/admin-users-page.tsx) | Lista e cadastra usuários. |
| pctat1 | Contatos administrativos | [admin-contacts-page.tsx](../../../apps/web/src/pages/admin/admin-contacts-page.tsx) | Associa contatos de emergência a um usuário. |
| pcuid1 | Cuidadores | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Cadastra cuidadores e abre a agenda semanal. |
| pchat1 | Chat da central | [admin-samu-chat-page.tsx](../../../apps/web/src/pages/admin/admin-samu-chat-page.tsx) | Carrega uma conversa e envia a mensagem da central. |
| pest1 | Estações | [admin-stations-page.tsx](../../../apps/web/src/pages/admin/admin-stations-page.tsx) | Cadastra estações e o ponto no mapa. |
| prela1 | Relatórios | [admin-reports-page.tsx](../../../apps/web/src/pages/admin/admin-reports-page.tsx) | Lista auditoria, eventos e notificações. |
| pdist1 | Distribuição | [admin-distribution-page.tsx](../../../apps/web/src/pages/admin/admin-distribution-page.tsx) | Publica o pacote do aplicativo. |
| psoco1 | Início do aplicativo web | [pwa-home-page.tsx](../../../apps/web/src/pages/pwa/pwa-home-page.tsx) | Dispara e acompanha o alerta do titular no navegador. |
| precb1 | Recebidos | [pwa-received-page.tsx](../../../apps/web/src/pages/pwa/pwa-received-page.tsx) | Lista os alertas recebidos pelo contato. |
| precb2 | Detalhe do recebido | [pwa-received-detail-page.tsx](../../../apps/web/src/pages/pwa/pwa-received-detail-page.tsx) | Mostra um alerta recebido. |
| pchat2 | Chat do aplicativo web | [pwa-chat-page.tsx](../../../apps/web/src/pages/pwa/pwa-chat-page.tsx) | Conversa do evento no navegador. |
| pctat2 | Contatos do aplicativo web | [pwa-contacts-page.tsx](../../../apps/web/src/pages/pwa/pwa-contacts-page.tsx) | Lista os contatos e envia o convite. |
| pconv1 | Convites | [pwa-invites-page.tsx](../../../apps/web/src/pages/pwa/pwa-invites-page.tsx) | Rota antiga: redireciona para Contatos. |
| pinst1 | Instalar | [pwa-install-page.tsx](../../../apps/web/src/pages/pwa/pwa-install-page.tsx) | Explica a instalação no navegador e o aviso de notificação. |
| psupo1 | Apoio | [pwa-support-page.tsx](../../../apps/web/src/pages/pwa/pwa-support-page.tsx) | Lista convites e vínculos de quem a pessoa apoia. |
| pcfpa1 | Configurações do aplicativo web | [pwa-settings-page.tsx](../../../apps/web/src/pages/pwa/pwa-settings-page.tsx) | Grava dados do perfil e a senha na PWA. |
| phist1 | Histórico | [pwa-history-page.tsx](../../../apps/web/src/pages/pwa/pwa-history-page.tsx) | Lista os alertas da própria conta. |
| phist2 | Detalhe do histórico | [pwa-history-detail-page.tsx](../../../apps/web/src/pages/pwa/pwa-history-detail-page.tsx) | Mostra um alerta do histórico. |
| pport1 | Portal | [portal-home-page.tsx](../../../apps/web/src/pages/portal/portal-home-page.tsx) | Atalhos da área autenticada. |
| pdown1 | Download | [app-download-page.tsx](../../../apps/web/src/pages/portal/app-download-page.tsx) | Oferece o pacote publicado para instalação. |
| pdocu1 | Documentos | [documents-page.tsx](../../../apps/web/src/pages/portal/documents-page.tsx) | Lista políticas e termos. |
| pnao1 | Página não encontrada | [not-found-page.tsx](../../../apps/web/src/pages/not-found-page.tsx) | Responde a uma rota que não existe. |

## Quadros

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| qconf1 | Cartão Configurações do sistema | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para parâmetros, expiração de senha e segurança. |
| qpend1 | Cartão Usuários pendentes | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para aprovar ou recusar solicitações. |
| qaces1 | Cartão Acessos | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para perfis Master, Admin Pânico e Admin Saúde. |
| qusua1 | Cartão Usuários | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para perfis, função, status e dispositivos. |
| qctat1 | Cartão Contatos | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para associar contatos de emergência. |
| qcuid1 | Cartão Cuidadores | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para cuidadores e horários semanais. |
| qesta1 | Cartão Estações | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para pontos fixos e viaturas do mapa. |
| qrela1 | Cartão Relatórios | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para auditoria, eventos e notificações. |
| qdist1 | Cartão Distribuição | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para publicar o APK e arquivar AAB/IPA. |
| qdown1 | Cartão Download | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para a visão de download do titular e do contato. |
| qpriv1 | Cartão Privacidade | [admin-home-page.tsx](../../../apps/web/src/pages/admin/admin-home-page.tsx) | Atalho para privacidade, exclusão de dados e CSAE. |
| qmenu1 | Menu principal | [admin-layout.tsx](../../../apps/web/src/layouts/admin-layout.tsx) | Barra lateral das rotas do painel. |
| qmenu2 | Menu do portal | [portal-layout.tsx](../../../apps/web/src/layouts/portal-layout.tsx) | Barra lateral das rotas do portal. |
| qcobr1 | Nível de abrangência | [coverage-level-card.tsx](../../../apps/web/src/components/admin/coverage-level-card.tsx) | Escolhe e grava o nível N1 a N4. |
| qmant1 | Identificação para manutenção | [config.tsx](../../../apps/web/src/admin/config.tsx) | Liga ou desliga a exibição dos códigos na tela. |
| qintg1 | Integração da central | [config.tsx](../../../apps/web/src/admin/config.tsx) | Mostra se a integração SAMU está ligada. |
| qsms1 | Canal de SMS | [config.tsx](../../../apps/web/src/admin/config.tsx) | Configura o canal de SMS e o teste de envio. |
| qprio1 | Prioridade dos alarmes | [config.tsx](../../../apps/web/src/admin/config.tsx) | Liga o alarme sonoro e a faixa visual de evento novo e permite testar o som. |
| qcada1 | Opções de cadastro | [config.tsx](../../../apps/web/src/admin/config.tsx) | Define o que o cadastro público pode pedir. |
| qoper1 | Parâmetros de operação | [config.tsx](../../../apps/web/src/admin/config.tsx) | Grava expiração de token e de senha e as janelas de escalonamento. |
| qgps1 | Rastreio por GPS | [config.tsx](../../../apps/web/src/admin/config.tsx) | Liga o rastreio das estações móveis e o intervalo de envio. |
| qfilt1 | Caixa de filtros | [crud-filter-box.tsx](../../../apps/web/src/components/admin/crud-filter-box.tsx) | Envolve os filtros das listas administrativas. |
| qtabe1 | Tabela | [crud-table-wrap.tsx](../../../apps/web/src/components/admin/crud-table-wrap.tsx) | Envolve a tabela com rolagem. |
| qbar1 | Barra lateral do mapa | [events-live-sidebar.tsx](../../../apps/web/src/components/sidebar/events-live-sidebar.tsx) | Lista os eventos ao lado do mapa. |
| qcolu1 | Coluna da central no mapa | [events-live-samu-column.tsx](../../../apps/web/src/components/samu/events-live-samu-column.tsx) | Coluna da central ao lado do mapa ao vivo. |
| qalar1 | Faixa de alarme | [emergency-alarm-banner.tsx](../../../apps/web/src/components/admin/emergency-alarm-banner.tsx) | Faixa do alarme de pânico ou de saúde em curso. |
| qpend2 | Usuários pendentes na tela de usuários | [admin-users-page.tsx](../../../apps/web/src/pages/admin/admin-users-page.tsx) | Fila de aprovação dentro da tela de usuários. |
| qgera1 | Gerenciar usuários | [admin-users-page.tsx](../../../apps/web/src/pages/admin/admin-users-page.tsx) | Lista para consultar e alterar usuários. |
| qnovc1 | Novo cuidador | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Cartão de inclusão de cuidador. |
| qdado1 | Dados cadastrais do cuidador | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Nome, contato e documentos do cuidador. |
| qhora1 | Horários semanais do cuidador | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Grade semanal no cadastro do cuidador. |
| qgerc1 | Gerenciar cuidadores | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Lista para consultar e alterar cuidadores. |
| qdest1 | Destino atual do download | [app-download-page.tsx](../../../apps/web/src/pages/portal/app-download-page.tsx) | Escolhe APK Android ou versão no navegador. |
| qapk1 | Versão recomendada do APK | [app-download-page.tsx](../../../apps/web/src/pages/portal/app-download-page.tsx) | Pacote Android indicado para instalação. |
| qsobr2 | Título Sobre | [admin-about-page.tsx](../../../apps/web/src/pages/admin/admin-about-page.tsx) | Cabeçalho da tela Sobre. |
| qpain1 | Cartão Painel web | [admin-about-page.tsx](../../../apps/web/src/pages/admin/admin-about-page.tsx) | Nome e versão do painel. |
| qapli1 | Cartão Aplicativo | [admin-about-page.tsx](../../../apps/web/src/pages/admin/admin-about-page.tsx) | Nome e versão do aplicativo. |
| qdocu1 | Documentos públicos | [admin-about-page.tsx](../../../apps/web/src/pages/admin/admin-about-page.tsx) | Links de políticas e sugestão de correção. |

## Janelas

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| jreco1 | Reconhecimento no mapa | [events-map-page.tsx](../../../apps/web/src/pages/admin/events-map-page.tsx) | Janela em que o operador reconhece o evento. |

## Modais

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| mfech1 | Fechamento pelo operador | [operator-close-modal.tsx](../../../apps/web/src/components/admin/operator-close-modal.tsx) | Encerra o evento com o motivo do operador. |
| mpaci1 | Busca de paciente | [sigs-patient-search-modal.tsx](../../../apps/web/src/components/sigs/sigs-patient-search-modal.tsx) | Busca o paciente no SIGS. |
| magd1 | Agenda do cuidador | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Edita os horários semanais do cuidador. |
| musua1 | Detalhe do usuário | [events-map-page.tsx](../../../apps/web/src/pages/admin/events-map-page.tsx) | Mostra o usuário ligado ao evento no mapa. |

## Formulários

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| elogi1 | Entrar | [login-page.tsx](../../../apps/web/src/pages/login-page.tsx) | Envia e-mail e senha. |
| esque1 | Esqueci a senha | [login-page.tsx](../../../apps/web/src/pages/login-page.tsx) | Pede a recuperação da senha. |
| ecada1 | Cadastro | [signup-page.tsx](../../../apps/web/src/pages/signup-page.tsx) | Envia a solicitação de cadastro. |
| esenh1 | Nova senha | [change-password-page.tsx](../../../apps/web/src/pages/change-password-page.tsx) | Grava a senha nova no lugar da temporária. |
| efale1 | Fale conosco | [feedback-page.tsx](../../../apps/web/src/pages/public/feedback-page.tsx) | Envia a mensagem de contato. |
| edado1 | Dados do aplicativo web | [pwa-settings-page.tsx](../../../apps/web/src/pages/pwa/pwa-settings-page.tsx) | Grava os dados do perfil. |
| esen2 | Senha do aplicativo web | [pwa-settings-page.tsx](../../../apps/web/src/pages/pwa/pwa-settings-page.tsx) | Troca a senha na PWA. |
| einvi1 | Convite | [pwa-contacts-page.tsx](../../../apps/web/src/pages/pwa/pwa-contacts-page.tsx) | Envia o convite de contato. |
| ecuid1 | Cuidador | [admin-caregivers-page.tsx](../../../apps/web/src/pages/admin/admin-caregivers-page.tsx) | Cria o cuidador. |
| eusua1 | Usuário | [admin-users-page.tsx](../../../apps/web/src/pages/admin/admin-users-page.tsx) | Cria o usuário. |
| ebusc1 | Carregar conversa | [admin-samu-chat-page.tsx](../../../apps/web/src/pages/admin/admin-samu-chat-page.tsx) | Carrega a conversa da central. |
| eenvi1 | Enviar mensagem | [admin-samu-chat-page.tsx](../../../apps/web/src/pages/admin/admin-samu-chat-page.tsx) | Envia a mensagem da central. |
| edist1 | Envio de pacote | [admin-distribution-page.tsx](../../../apps/web/src/pages/admin/admin-distribution-page.tsx) | Envia o pacote para publicação. |
| ectat1 | Contato | [admin-contacts-page.tsx](../../../apps/web/src/pages/admin/admin-contacts-page.tsx) | Inclui o contato de emergência. |
| eesta1 | Estação | [admin-stations-page.tsx](../../../apps/web/src/pages/admin/admin-stations-page.tsx) | Grava a estação. |

## Componentes

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| cabas1 | Barra de abas do aplicativo web | [pwa-tab-bar.tsx](../../../apps/web/src/components/pwa/pwa-tab-bar.tsx) | Navegação inferior da PWA. |
| cmapa1 | Mapa | [events-live-map.tsx](../../../apps/web/src/components/map/events-live-map.tsx) | Desenha o mapa dos eventos. |
| cctrl1 | Controles do mapa | [events-map-controls.tsx](../../../apps/web/src/components/map/events-map-controls.tsx) | Liga trilhas, estações e o filtro de evento. |
| cpick1 | Escolha de ponto | [station-map-picker.tsx](../../../apps/web/src/components/map/station-map-picker.tsx) | Escolhe o ponto da estação no mapa. |
| cacr1 | Ações da central | [samu-cru-actions.tsx](../../../apps/web/src/components/samu/samu-cru-actions.tsx) | Ações da central no painel e no portal. |
| cchat1 | Conversa da central | [samu-cru-chat.tsx](../../../apps/web/src/components/samu/samu-cru-chat.tsx) | Mensagens da conversa da central. |
| cajda1 | Ícone de ajuda | [ajuda-icone.tsx](../../../apps/web/src/components/ajuda-icone.tsx) | Abre a ajuda contextual. |
| cpush1 | Aviso de notificação | [pwa-push-opt-in.tsx](../../../apps/web/src/components/pwa/pwa-push-opt-in.tsx) | Pede a permissão de notificação no navegador. |
| csafa1 | Guia do navegador | [pwa-safari-guide.tsx](../../../apps/web/src/components/pwa/pwa-safari-guide.tsx) | Explica como instalar no Safari. |
| ctog1 | Interruptor de contato | [contact-toggle.tsx](../../../apps/web/src/components/admin/contact-toggle.tsx) | Liga ou desliga o papel de contato. |
| cbusc1 | Busca de usuário | [user-search-field.tsx](../../../apps/web/src/components/admin/user-search-field.tsx) | Busca um usuário pelo nome. |
| csaud1 | Vínculo de saúde | [caregiver-health-users-field.tsx](../../../apps/web/src/components/admin/caregiver-health-users-field.tsx) | Vincula usuários de saúde ao cuidador. |
| cemba1 | Selo da central | [samu-integration-badge.tsx](../../../apps/web/src/components/admin/samu-integration-badge.tsx) | Mostra se a integração SAMU está ligada, sem dado pessoal. |
| cfilt1 | Campos de filtro | [composite-filter-fields.tsx](../../../apps/web/src/components/admin/composite-filter-fields.tsx) | Campos da busca e o envio do filtro. |
| cpani1 | CHAT Portal do Pânico | [events-live-samu-column.tsx](../../../apps/web/src/components/samu/events-live-samu-column.tsx) | Sala do Portal do Pânico na coluna de eventos. |
| cpsam1 | CHAT Portal SAMU | [events-live-samu-column.tsx](../../../apps/web/src/components/samu/events-live-samu-column.tsx) | Sala do Portal SAMU na coluna de eventos. |

## Aplicativo móvel

A etiqueta fica no conteúdo da tela, no topo do painel, da caixa ou da janela. O interruptor de Configurações liga e desliga a exibição. O registro lido pelos scripts continua em `.glpi/manutencao/registro-codigos.json`.

### Painéis

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| plogm1 | Entrar | [login.tsx](../../../apps/mobile/app/login.tsx) | Autentica e-mail e senha e abre a sessão no aplicativo. |
| pcadm1 | Solicitar cadastro | [register.tsx](../../../apps/mobile/app/register.tsx) | Recebe a solicitação de cadastro no aplicativo. |
| pessm1 | Nova senha por SMS | [forgot-password.tsx](../../../apps/mobile/app/forgot-password.tsx) | Pede o código recebido por SMS e a senha nova. |
| psenm1 | Nova senha obrigatória | [change-password.tsx](../../../apps/mobile/app/change-password.tsx) | Troca a senha temporária antes de seguir. |
| pboot1 | Entrada do aplicativo | [index.tsx](../../../apps/mobile/app/index.tsx) | Escolhe a primeira tela depois que o aplicativo abre. |
| pperm1 | Permissões de alerta | [alert-permissions.tsx](../../../apps/mobile/app/alert-permissions.tsx) | Lista as permissões usadas no alerta. |
| pprot1 | Proteção do aparelho | [device-protection.tsx](../../../apps/mobile/app/device-protection.tsx) | Passos para o alerta aparecer com a tela bloqueada. |
| pprfm1 | Perfil avulso | [profile.tsx](../../../apps/mobile/app/profile.tsx) | Configurações abertas fora da barra de abas. |
| pbusm1 | Busca de cuidador | [buscar-cuidador.tsx](../../../apps/mobile/app/buscar-cuidador.tsx) | Procura um cuidador para um titular. |
| pchcm1 | Chat com o cuidador | [cuidador-chat.tsx](../../../apps/mobile/app/cuidador-chat.tsx) | Conversa direta com o cuidador. |
| psals1 | Salas de socorro | [evento-salas.tsx](../../../apps/mobile/app/evento-salas.tsx) | Lista as salas de um pedido de socorro. |
| psala1 | Sala do socorro | [evento-sala.tsx](../../../apps/mobile/app/evento-sala.tsx) | Mensagens da sala aberta. |
| pmobi1 | Início | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Botão de emergência e acompanhamento do alerta aberto. |
| pmobc1 | Pessoas | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Guardiães, tutelados e cuidadores. |
| pmobr1 | Alerta | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Pedidos recebidos e enviados. |
| precd1 | Pedido recebido | [[id].tsx](../../../apps/mobile/app/%28tabs%29/received/[id].tsx) | Detalhe de um alerta recebido. |
| pmobh1 | Histórico | [index.tsx](../../../apps/mobile/app/%28tabs%29/history/index.tsx) | Histórico dos alertas da conta. |
| phisd1 | Detalhe do chamado | [[id].tsx](../../../apps/mobile/app/%28tabs%29/history/[id].tsx) | Tela de um chamado do histórico. |
| pmobs1 | Central | [samu.tsx](../../../apps/mobile/app/%28tabs%29/samu.tsx) | Chat do aplicativo e conversa com a central SAMU. |
| pmobp1 | Perfil | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Configurações do aplicativo, inclusive o interruptor da marca. |
| pmobu1 | Apoio (redireciona para Pessoas) | [support.tsx](../../../apps/mobile/app/%28tabs%29/support.tsx) | Rota antiga: abre Pessoas. |
| pcuho1 | Início do cuidador | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Resumo do plantão do cuidador. |
| pcusd1 | Titulares do cuidador | [health-users.tsx](../../../apps/mobile/app/%28caregiver%29/health-users.tsx) | Lista completa dos titulares do cuidador. |
| pcupr1 | Perfil do cuidador | [profile.tsx](../../../apps/mobile/app/%28caregiver%29/profile.tsx) | Conta e preferências do cuidador. |
| pcusu1 | Apoio do cuidador | [support.tsx](../../../apps/mobile/app/%28caregiver%29/support.tsx) | Convites e pessoas que o cuidador apoia. |
| pcage1 | Escala do cuidador | [schedule.tsx](../../../apps/mobile/app/%28caregiver%29/schedule.tsx) | Grade semanal do cuidador. |
| pcusa1 | Chat do cuidador | [samu.tsx](../../../apps/mobile/app/%28caregiver%29/samu.tsx) | Conversa da central no perfil do cuidador. |
| pcalr1 | Alertas do cuidador | [index.tsx](../../../apps/mobile/app/%28caregiver%29/alerts/index.tsx) | Lista os alertas de saúde do cuidador. |
| pestm1 | Rastreador da estação | [index.tsx](../../../apps/mobile/app/%28station-tracker%29/index.tsx) | Estado do rastreio da estação móvel. |
| pests1 | Permissões do rastreador | [settings.tsx](../../../apps/mobile/app/%28station-tracker%29/settings.tsx) | Permissões usadas pelo rastreio. |

### Quadros

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| qmlog1 | Login | [login.tsx](../../../apps/mobile/app/login.tsx) | Campos de e-mail e senha. |
| qmrdp1 | Dados pessoais do cadastro | [register.tsx](../../../apps/mobile/app/register.tsx) | Nome e contato informados no cadastro. |
| qmren1 | Endereço do cadastro | [register.tsx](../../../apps/mobile/app/register.tsx) | Endereço informado no cadastro. |
| qmrpr1 | Perfil do cadastro | [register.tsx](../../../apps/mobile/app/register.tsx) | Perfil pedido no cadastro. |
| qmal2 | Proteção do aparelho | [alert-permissions.tsx](../../../apps/mobile/app/alert-permissions.tsx) | Atalho para os passos de proteção do aparelho. |
| qmal3 | Permissão de alerta | [alert-permissions.tsx](../../../apps/mobile/app/alert-permissions.tsx) | Uma permissão de alerta e o estado dela. |
| qmalp1 | Introdução das permissões | [alert-permissions.tsx](../../../apps/mobile/app/alert-permissions.tsx) | Explica por que as permissões são pedidas. |
| qmpro1 | Estado da proteção | [device-protection.tsx](../../../apps/mobile/app/device-protection.tsx) | Mostra se a proteção do aparelho está em dia. |
| qmstp1 | Passo da proteção | [device-protection.tsx](../../../apps/mobile/app/device-protection.tsx) | Um passo da proteção e a ação para concluí-lo. |
| qmpcf1 | Configurações do perfil avulso | [profile.tsx](../../../apps/mobile/app/profile.tsx) | Ajustes da conta nesta tela. |
| qmpdd1 | Dados pessoais do perfil avulso | [profile.tsx](../../../apps/mobile/app/profile.tsx) | Nome e contato nesta tela. |
| qmpen1 | Endereço do perfil avulso | [profile.tsx](../../../apps/mobile/app/profile.tsx) | Endereço nesta tela. |
| qmpsp1 | Privacidade do perfil avulso | [profile.tsx](../../../apps/mobile/app/profile.tsx) | Atalhos de privacidade nesta tela. |
| qmbu1 | Titular da busca | [buscar-cuidador.tsx](../../../apps/mobile/app/buscar-cuidador.tsx) | Escolhe o titular da busca. |
| qmbu2 | Horário da busca | [buscar-cuidador.tsx](../../../apps/mobile/app/buscar-cuidador.tsx) | Informa o horário em que o cuidador deve atender. |
| qmsal1 | Sala de socorro | [evento-salas.tsx](../../../apps/mobile/app/evento-salas.tsx) | Abre uma sala da lista. |
| qmapo1 | Quem só é contato | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Aviso para quem não dispara o próprio alerta. |
| qmass1 | Assistência imediata | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Atalhos de ajuda imediata na tela inicial. |
| qmcam1 | Modo discreto | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Liga ou desliga o modo discreto. |
| qmcnf1 | Cancelamento do envio | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Contagem para cancelar o envio. |
| qmenv1 | Envio do alerta | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Estado do envio em andamento. |
| qmgrv1 | Gravação | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Estado da gravação de áudio do alerta. |
| qmpan1 | Botão de pânico | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Área do botão que dispara o alerta. |
| qmsta1 | Status dos contatos | [index.tsx](../../../apps/mobile/app/%28tabs%29/index.tsx) | Situação dos contatos avisados. |
| qcuap1 | Seus cuidadores | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Contratação e escala dos cuidadores. |
| qgua1 | Contatos de emergência (guardiães) | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Convite de até três pessoas. |
| qmctt1 | Contato de emergência | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Um guardião da lista. |
| qtut1 | Seus tutelados | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Convites pendentes e vínculos aceitos. |
| qenv1 | Seus pedidos de ajuda | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Caixa dos pedidos enviados. |
| qmenv2 | Pedido enviado | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Um pedido da caixa de enviados. |
| qmrec1 | Pedido recebido | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Um pedido da caixa de recebidos. |
| qped1 | Pedidos de ajuda para você | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Caixa dos pedidos recebidos. |
| qmout1 | Outros contatos | [[id].tsx](../../../apps/mobile/app/%28tabs%29/received/[id].tsx) | Contatos avisados neste pedido. |
| qmhst1 | Chamado do histórico | [index.tsx](../../../apps/mobile/app/%28tabs%29/history/index.tsx) | Um chamado da lista. |
| qmhdc1 | Detalhe do chamado | [[id].tsx](../../../apps/mobile/app/%28tabs%29/history/[id].tsx) | Dados do chamado aberto. |
| qmhnt1 | Notificações do chamado | [[id].tsx](../../../apps/mobile/app/%28tabs%29/history/[id].tsx) | Avisos enviados naquele chamado. |
| qmsoc1 | Pedido de socorro no chat | [samu.tsx](../../../apps/mobile/app/%28tabs%29/samu.tsx) | Pedido ligado à conversa da central. |
| qmapp1 | Aplicativo e atualizações | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Versão instalada e aviso de atualização. |
| qmatl1 | Atalho flutuante | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Liga o atalho flutuante do alerta. |
| qmcta1 | Minha conta | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Resumo da conta. |
| qmdad1 | Dados pessoais | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Nome e contato do perfil. |
| qmdis1 | Dispositivos vinculados | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Aparelhos ligados à conta. |
| qmend1 | Endereço | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Endereço do perfil. |
| qmest1 | Estação móvel vinculada | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Estação ligada a esta conta. |
| qmger1 | Gerenciar conta | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Ações de saída e de encerrar o papel. |
| qmman1 | Interruptor de manutenção | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Liga ou desliga a exibição dos códigos. |
| qmpap1 | Papel de contato | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Mostra se a conta também é contato. |
| qmper1 | Permissões de alerta | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Atalho para as permissões do alerta. |
| qmprf1 | Preferências | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Preferências do aplicativo. |
| qmsob1 | Sobre e privacidade | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Créditos, políticas e termos. |
| qmapo2 | Pessoas que você apoia | [SupportPanel.tsx](../../../apps/mobile/components/SupportPanel.tsx) | Vínculos de apoio já aceitos. |
| qmcon1 | Convites recebidos para apoiar | [SupportPanel.tsx](../../../apps/mobile/components/SupportPanel.tsx) | Convites de apoio ainda sem resposta. |
| qmpen2 | Pedidos de cuidador pendentes | [CaregiverAssignments.tsx](../../../apps/mobile/components/CaregiverAssignments.tsx) | Pedidos de cuidador ainda sem resposta. |
| qmvin1 | Cuidadores vinculados | [CaregiverAssignments.tsx](../../../apps/mobile/components/CaregiverAssignments.tsx) | Cuidadores já aceitos. |
| qcher1 | Saudação do cuidador | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Cumprimento e contexto do plantão. |
| qcsal1 | Salas de socorro do cuidador | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Salas abertas para o cuidador. |
| qmcac1 | Aceites pendentes | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Vínculos que o cuidador ainda não aceitou. |
| qmcal1 | Alertas de saúde | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Alertas recentes dos titulares. |
| qmces1 | Escala resumida | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Próximos horários da escala. |
| qmche1 | Titulares de saúde | [index.tsx](../../../apps/mobile/app/%28caregiver%29/index.tsx) | Pessoas sob cuidado. |
| qmsau1 | Titular de saúde | [health-users.tsx](../../../apps/mobile/app/%28caregiver%29/health-users.tsx) | Um titular e o atalho de contato. |
| qmcct1 | Conta do cuidador | [profile.tsx](../../../apps/mobile/app/%28caregiver%29/profile.tsx) | Ações da conta do cuidador. |
| qmcpf1 | Preferências do cuidador | [profile.tsx](../../../apps/mobile/app/%28caregiver%29/profile.tsx) | Preferências desta conta. |
| qmcpr1 | Dados do cuidador | [profile.tsx](../../../apps/mobile/app/%28caregiver%29/profile.tsx) | Dados exibidos do cuidador. |
| qmesc1 | Dia da escala | [schedule.tsx](../../../apps/mobile/app/%28caregiver%29/schedule.tsx) | Horários de um dia. |
| qmcsa1 | Titular no chat | [samu.tsx](../../../apps/mobile/app/%28caregiver%29/samu.tsx) | Escolhe o titular da conversa. |
| qmcal2 | Alerta do cuidador | [index.tsx](../../../apps/mobile/app/%28caregiver%29/alerts/index.tsx) | Um alerta da lista. |
| qmsti1 | Estação vinculada | [index.tsx](../../../apps/mobile/app/%28station-tracker%29/index.tsx) | Estação atribuída a este aparelho. |
| qmsti2 | Status do rastreio | [index.tsx](../../../apps/mobile/app/%28station-tracker%29/index.tsx) | Informa se o envio de posição está ligado. |
| qmst1 | Introdução do rastreador | [settings.tsx](../../../apps/mobile/app/%28station-tracker%29/settings.tsx) | Explica o rastreio da estação. |
| qmst2 | Permissão do rastreador | [settings.tsx](../../../apps/mobile/app/%28station-tracker%29/settings.tsx) | Uma permissão do rastreador e o estado dela. |

### Janelas

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| jconv1 | Convite de contato | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Convida um contato de emergência. |
| jedit1 | Apelido do contato | [contacts.tsx](../../../apps/mobile/app/%28tabs%29/contacts.tsx) | Altera o apelido de um contato. |
| jsair1 | Deixar o papel de contato | [profile.tsx](../../../apps/mobile/app/%28tabs%29/profile.tsx) | Confirma a saída do papel de contato. |
| jdeix1 | Deixar de apoiar | [SupportPanel.tsx](../../../apps/mobile/components/SupportPanel.tsx) | Confirma o fim de um apoio. |
| jatua1 | Atualização do aplicativo | [AppUpdateModal.tsx](../../../apps/mobile/components/AppUpdateModal.tsx) | Avisa que há uma versão nova do aplicativo. |
| jacie1 | Alerta recebido | [AcknowledgeAlertModal.tsx](../../../apps/mobile/components/AcknowledgeAlertModal.tsx) | Pede o reconhecimento de um alerta recebido. |
| jedia1 | Edição da escala | [schedule.tsx](../../../apps/mobile/app/%28caregiver%29/schedule.tsx) | Altera o horário de um dia. |

### Componentes

| Código | Elemento | Arquivo | Função |
|---|---|---|---|
| cativ1 | Exibir apenas pedidos ativos | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Filtra eventos que não estão encerrados. |
| cult1 | Mostrar últimos pedidos | [index.tsx](../../../apps/mobile/app/%28tabs%29/received/index.tsx) | Limita a quantidade de pedidos enviados. |
