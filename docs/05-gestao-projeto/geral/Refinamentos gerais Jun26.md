# Mobile:

## Ambos APPs (Usuário e Contato):
- [x] 1.1. Integrar Botôes de disparo de pânico e Chave Liga/desliga em um único botão. Rever a funcionalidade da chave liga e desliga.
- [x] 1.2. A janela do botão "* Acionar emergência" tem três botões sem função (Respiração, Pressãp e Consciência). Retirar os botôes.
- [x] 1.3. Por que existem dois ícones de menu (Histórico e history[id]) na barra de menús? Eliminar o history[id].
- 2.1. Como fazer o app funcionar enquanto não estiver rodando efetivamente (como acontece com o app Whatsapp, que abre/roda automaticamenet quando chega uma nova mensagem). Notificações push, broadcast receivers para SMS, FCM, interceptar SMS, serviço em Background profundo
- 2.2. Otimizar para econmomizar bateria  

## app logado como Contato:
- 3.1. Para um contato eliminar seu cadastro, precisa responder questâo: "Por que está deixando o papel de pessoa de contato de <nome do usuário>?" Justifique seu cancelamento."  A resposta precisa ser salva no registro de log de auditoria e em campo específico no cadastro de contatos antes da deleção lógica.
- 4.1. As mensagens de alerta, mostradas na tela de alertas, devem diferenciar se o evento é de pânico ou de saúde.
- [x] 1.4. Os contatos devem ter acesso as informações de contatos dos outros contatos ligados ao usuário que o convidou/cadastrou. (Para que possam se comunicar entre si caso necessário)

## APP logado como usuário:



# WEB (frontend):

## "Janela de Evento" no painel "Eventos ao Vivo":
- [x] 5.1. Mensagens subsequêntes de rechamada mesmo usuário, mesmo evento, mesmo local devem ser integrados em uma única janela substituindo cada novo evento por um contador de eventos auto incrementados, para evitar superpopulação de janelas na área de janelas.
- [x] 5.2. Existem dois botões "Reconhecer selecionado". Eliminar o que fica na aba de janelas de eventos recolhível
- [x] 5.3. Alterar mensagem de confirmação "Confirmar reconhecimento". Onde se vê: "Confirme apenas se deseja reconhecer o evento abaixo." por: Confirme apenas se realmente vai EFETIVASMENTE ATENDER ou se ja providenciou o atendimento referente ao evento abaixo. O atendimento será atribuido a sua pessoa."



