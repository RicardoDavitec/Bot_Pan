# Introdução de recursos de edição e acesso rápido aos contatos e usuários
## Objetivo
Refinar o painel de eventos ao vivo com recursos de edição e acesso rápido aos contatos e usuários, melhorando a eficiência operacional e a experiência do usuário.

## BUGS FIXEs   
- [x] Implementar botões de acesso rápido na barra de menu esquerdo para detalhes de contato e usuário diretamente no painel de eventos ao vivo.
  <!-- glpi: plan_start="2026-05-20 07:45:00" plan_end="2026-05-20 08:00:00" real_start="2026-05-20 07:45:00" real_end="2026-05-20 08:00:00" temporal_source="correlated" -->
- [x] Permitir edição rápida de informações de contato e usuário a partir do painel.(nome e telefone)
  <!-- glpi: plan_start="2026-05-20 08:00:00" plan_end="2026-05-20 08:15:00" real_start="2026-05-20 08:00:00" real_end="2026-05-20 08:15:00" temporal_source="correlated" -->
- [ ] Garantir que as alterações sejam refletidas em tempo real no painel.
  <!-- glpi: plan_start="2026-05-20 08:15:00" plan_end="2026-05-20 08:30:00" real_start="2026-05-20 08:15:00" real_end="2026-05-20 08:30:00" temporal_source="correlated" -->
- [x] Implementar botão de acesso ao áudio do evento no painel "Eventos ao Vivo" — exibir botão 🔊 por evento quando houver gravação disponível, permitindo ouvir o áudio diretamente na tela sem sair do painel.
  <!-- glpi: plan_start="2026-05-20 08:30:00" plan_end="2026-05-20 08:45:00" real_start="2026-05-20 08:30:00" real_end="2026-05-20 08:45:00" temporal_source="correlated" -->
- [ ] Manter a consistência visual e a usabilidade do painel e no banco de dados.
  <!-- glpi: plan_start="2026-05-21 13:43:19" plan_end="2026-05-21 13:58:19" real_start="2026-05-21 13:43:19" real_end="2026-05-21 13:58:19" temporal_source="correlated" -->
-- As informações podem aparecer em um balão ao precionar sobre o ícone de posição do evento no mapa ou em um modal lateral, a ser definido com base na melhor experiência de usuário.
- [ ] Se sair da página de "eventos ao Vivo" ao retorna ela volta sempre vazia, sem manter o estado anterior de filtros ou rolagem da lista e eventos sem respostas.
  <!-- glpi: plan_start="2026-05-21 13:58:19" plan_end="2026-05-21 14:13:19" real_start="2026-05-21 13:58:19" real_end="2026-05-21 14:13:19" temporal_source="correlated" -->
  -- Eventos sem resposta/reconhecimento devem permanece ativos no mapa té serem reconhecidos. 
  -- O botão de "Reconhecer selecionado" deve ser criterioso no painel "Eventos ao Vivo", pois se ativado indiferentemente ou por engano pode prejudicar atendimento ao usuário.
- [x] O display de filtros da tela de "Eventos ao Vivo" com fundo transparente e sem bordas e texto em cor muito clara (grosseiramente branca), dificulta a visualização dos filtros e a interação com eles, especialmente em contraste com o mapa e os eventos.
  <!-- glpi: plan_start="2026-05-21 14:13:19" plan_end="2026-05-21 14:28:19" real_start="2026-05-21 14:13:19" real_end="2026-05-21 14:28:19" temporal_source="correlated" -->
- [x] A janela resposniva de informações do evento "i" (janela:"ver detalhess do evento"), transparente e sem bordas, dificulta a leitura e a interação com as informações do evento, especialmente em contraste com o mapa e os eventos.
  <!-- glpi: plan_start="2026-05-21 14:28:19" plan_end="2026-05-21 14:43:19" real_start="2026-05-21 14:28:19" real_end="2026-05-21 14:43:19" temporal_source="correlated" -->

### Itens novos identificados recentemente
- [x] Ajustar o visual dos filtros da tela de "Eventos ao Vivo" para melhorar contraste, legibilidade e interação.
  <!-- glpi: plan_start="2026-05-21 14:43:19" plan_end="2026-05-21 14:58:19" real_start="2026-05-21 14:43:19" real_end="2026-05-21 14:58:19" temporal_source="correlated" -->
- [x] Ajustar a janela responsiva de informações do evento "i" para melhorar contraste, legibilidade e interação.
  <!-- glpi: plan_start="2026-05-21 14:58:19" plan_end="2026-05-21 22:24:08" real_start="2026-05-21 14:58:19" real_end="2026-05-21 22:24:08" temporal_source="interpolated" -->


## seleção de escopo de exibição de eventos

- [x] Implementar recurso de filtro escolha de exibição de eventos por quantidade ou faixa de período de ocorrência de últimos eventos.
  <!-- glpi: plan_start="2026-05-21 22:24:08" plan_end="2026-05-22 05:49:58" real_start="2026-05-21 22:24:08" real_end="2026-05-22 05:49:58" temporal_source="interpolated" -->
-- Por exemplo: Ultimos <x> eventos, Eventos nas últimas <x> minutos ou horas ou dias
</x></x>

## REFINAMENTOS:
- [x] Colocar ícone de visualizar senha na tela de login para facilitar a digitação.
  <!-- glpi: plan_start="2026-05-22 05:49:58" plan_end="2026-05-22 13:15:48" real_start="2026-05-22 05:49:58" real_end="2026-05-22 13:15:48" temporal_source="interpolated" -->
- [x] Adicionar opção de "Lembrar-me" na tela de login para melhorar a experiência do usuário.
  <!-- glpi: plan_start="2026-05-22 13:15:48" plan_end="2026-05-22 20:41:38" real_start="2026-05-22 13:15:48" real_end="2026-05-22 20:41:38" temporal_source="interpolated" -->
- [x] Se houver sub-evento registrado com alteração de posição do usuário traçar caminho(linha) entre posição atual e a última posição registrada para facilitar a visualização do trajeto do usuário.
  <!-- glpi: plan_start="2026-05-22 20:41:38" plan_end="2026-05-22 20:56:38" real_start="2026-05-22 20:41:38" real_end="2026-05-22 20:56:38" temporal_source="correlated" -->
- [x] Permitir estipular região de abrangência do monitoramento de Eventos ao Vico, para evitar que eventos antigos ou muito distantes continuem ativos no painel.
  <!-- glpi: plan_start="2026-05-22 20:56:38" plan_end="2026-05-22 21:11:38" real_start="2026-05-22 20:56:38" real_end="2026-05-22 21:11:38" temporal_source="correlated" -->
-- pode ser incorporadono filtro de escolha de exibição de eventos por quantidade ou faixa de período de ocorrência, ou ser um filtro adicional. 
-- Por exemplo, eventos ocorridos há mais de 24 horas ou a mais de 50 km do centro da cidade.
- [x] Menu vertical geral safe-vida, deve ter recurso de recolher e reexibir como foi feito com o menu "Evento ao Vivo" Com uso do mesmo padrão de ícone de seta para indicar estado recolhido ou expandido, para otimizar o espaço da tela e melhorar a usabilidade.
  <!-- glpi: plan_start="2026-05-22 21:11:38" plan_end="2026-05-22 21:26:38" real_start="2026-05-22 21:11:38" real_end="2026-05-22 21:26:38" temporal_source="correlated" -->