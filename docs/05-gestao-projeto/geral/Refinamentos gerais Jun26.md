# Mobile:

## Ambos APPs (Usuário e Contato):
- [x] 1.1. Integrar Botôes de disparo de pânico e Chave Liga/desliga em um único botão. Rever a funcionalidade da chave liga e desliga.
- [x] 1.2. A janela do botão "* Acionar emergência" tem três botões sem função (Respiração, Pressãp e Consciência). Retirar os botôes.
- [x] 1.3. Por que existem dois ícones de menu (Histórico e history[id]) na barra de menús? Eliminar o history[id].
- [~] 2.1. App em background — **NAO concluido** (16–22/06: Planos A–I + permissoes vc35). Push chega e toque abre app; **auto-abrir modal/FSI falha** com app morto/minimizado/bloqueado mesmo com FSI+overlay+push concedidos no perfil. Retomar depois. Ver [`TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md).
- [x] 2.2. Otimizar para econmomizar bateria
- [ ] 10.1. A janela de convite de contato precisa incluir campos de e-mail e telefone (campo Obrigatório). O contato salvo na tabela USER deve ser replicada na tabela EmergencyContact.
- [ ] 10.2. Ao rodar o app, ele deve verificar se a versão do APP está atualizada com a mais recente no registro da tabela AppRelease (Android ou Apple). Chamar página de download pode ser uma opção.  
- [ ] 10.3. Criar opção de verificar/instalar atualizações do APP no menu de configurações.


## app logado como Contato:
- [ ] 3.1. Para um contato eliminar seu cadastro, precisa responder questâo: "Por que está deixando o papel de pessoa de contato de <nome do usuário>?" Justifique seu cancelamento."  A resposta precisa ser salva no registro de log de auditoria e em campo específico no cadastro de contatos antes da deleção lógica.
- [ ] 4.1. As mensagens de alerta, mostradas na tela de alertas, devem diferenciar se o evento é de pânico ou de saúde.
- [x] 1.4. Os contatos devem ter acesso as informações de contatos dos outros contatos ligados ao usuário que o convidou/cadastrou. (Para que possam se comunicar entre si caso necessário)

## APP logado como usuário:

## APP logado como Cuidador:
- [ ] 9.2. -Criar o modo "cuidador" no aplicativo.

# WEB (frontend):

## "Janela de Evento" no painel "Eventos ao Vivo":
- [x] 5.1. Mensagens subsequêntes de rechamada mesmo usuário, mesmo evento, mesmo local devem ser integrados em uma única janela substituindo cada novo evento por um contador de eventos auto incrementados, para evitar superpopulação de janelas na área de janelas.
- [x] 5.2. Existem dois botões "Reconhecer selecionado". Eliminar o que fica na aba de janelas de eventos recolhível
- [x] 5.3. Alterar mensagem de confirmação "Confirmar reconhecimento". Onde se vê: "Confirme apenas se deseja reconhecer o evento abaixo." por: Confirme apenas se realmente vai EFETIVASMENTE ATENDER ou se ja providenciou o atendimento referente ao evento abaixo. O atendimento será atribuido a sua pessoa."
- [x] 6.1. Criar Centro de distribuição de aplicativos com recurso do painel WEB, de onde seja possíuvel baixar o(s) aplicativo(s) móveis.
- [ ] 7.1. Reorganizar caixas de edição dos campos CRUDE nos paineis de cadastro de usuários, Contatos. As caixas de edição dos campos estão muito curtos e inadequados para o tamanho dos dados a serem editados/inseridos
- [ ] 8.1. Criar recurso de controle de Estação de Acompanhamento móvel (Viatura ou ambulância) ou fixo (Delegacia ou Centro de saúde), geolocalizado com acompanhamento de movimentação em tempo real (quando móvel), mostrados no mapa. Inserir informações de cadastro (contato, endereço, telefone, site, Latitude, longitude, horário de funcionamento, etc.) O cadastro deve permitir inserir a rastreio de localização em tempo real para os móveis e único para os fixos, escolhidos por inserção manual ou clicando na posição no Maps. A estação móvel pode ser um celular ou tablet ou algo semelhante (Somente aparato geolocalizador com Chip Celular para instalar na viatura ou ambulância)
- [ ] 9.1. Criar novo tipo de usuário: "Cuidador", com cadastro independente, mais informações de horários de atendimento semanais. etc. 




