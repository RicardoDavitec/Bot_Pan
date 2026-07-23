# Implementações adicionais de usabilidade e reparos observados no uso do APP 
## REPAROS:
- [x] O alarme de aviso de evento para o contato está muito tímido. Precisa acordar, tremer, gritar, etc até ação de reconehcemimento do operadpr de contato.(mesmo que (se) o app estive Offline, se possível)
  <!-- glpi: plan_start="2026-05-20 07:45:00" plan_end="2026-05-20 08:00:00" real_start="2026-05-20 07:45:00" real_end="2026-05-20 08:00:00" temporal_source="correlated" -->
- [x] O Usuário ja tem link de acesso ao audio que ele gravou, mas ao clicar em ouvir o sistea retorna erro: (Erro com.google.android.exoplayer2.upstrearn.HttpDataSourse$InvalidResponseCodeException: Resposne code: 404)
  <!-- glpi: plan_start="2026-05-20 08:00:00" plan_end="2026-05-20 08:15:00" real_start="2026-05-20 08:00:00" real_end="2026-05-20 08:15:00" temporal_source="correlated" -->

## REFINAMENTOS:
- [x] Inserir recurso para o contato retornar confirmação de reconhecimento também para o usuário (Não despresar a necessidade de aviso camuflado para o modo camuflado.( <usuário> a sua pizza está a caminho!))
  <!-- glpi: plan_start="2026-05-20 08:15:00" plan_end="2026-05-20 08:30:00" real_start="2026-05-20 08:15:00" real_end="2026-05-20 08:30:00" temporal_source="correlated" -->
- [x] Nas mensagens SMS, incluir link para acesso direto ao aplicativo na tela de reconhecimento.
  <!-- glpi: plan_start="2026-05-20 08:30:00" plan_end="2026-05-20 08:45:00" real_start="2026-05-20 08:30:00" real_end="2026-05-20 08:45:00" temporal_source="correlated" -->
- [ ] Trocar botão do pânco por interruptor do pânico.
  <!-- glpi: plan_start="2026-05-20 08:45:00" plan_end="2026-05-20 08:50:00" real_start="2026-05-20 08:45:00" real_end="2026-05-20 08:50:00" temporal_source="interpolated" -->
-- Enquanto estiver ativado envia novo evento a cada 5 minutos ou se posição geográfica mudar mais que 100m da posição do último evento.
-- Após evento inicial setar novo evento como sub-evento incrementando campo sub_evento e atualizando latitude, longitude e accuracy_m.
- [ ] O texto do checkbox "Li e aceito os termos de uso.." deve ser link apontando para a página de documentos público do frontend.
  <!-- glpi: plan_start="2026-05-20 08:50:00" plan_end="2026-05-20 08:55:00" real_start="2026-05-20 08:50:00" real_end="2026-05-20 08:55:00" temporal_source="interpolated" -->
  -- OS termos de uso deve sder um formulário com checkbox de aceite por item (na frente de cada item) ou na forma de googleform com checkbox item a item dos termos de aceite e uso, para garantir que o usuário leia e aceite cada item individualmente.
- [ ] criar recurso de comunicação entre os contados registrado para um ususário.
  <!-- glpi: plan_start="2026-05-20 08:55:00" plan_end="2026-05-20 09:00:00" real_start="2026-05-20 08:55:00" real_end="2026-05-20 09:00:00" temporal_source="interpolated" -->
- [ ] Alterar a função de botâo de pânico ou emergência para interruptor (on/Off) para manter o o chamado de socorro ativo até que o usuário desligue, ou seja, o evento de pânico deve permanecer ativo e ser atualizado periodicamente (a cada 5 minutos ou se houver mudança significativa de localização) até que o usuário reconheça ou desligue o alarme.
  <!-- glpi: plan_start="2026-05-20 09:00:00" plan_end="2026-05-20 09:15:00" real_start="2026-05-20 09:00:00" real_end="2026-05-20 09:15:00" temporal_source="correlated" -->
  -- Enquanto ligado o interruptor, um novo sub-evento defve ser criado a cada 5 min. ou se a posição do usuário mudar em mais de 100 metros da última posição registrada, atualizando os campos de latitude, longitude e accuracy_m do evento principal e incrementando o campo sub_evento para indicar a sequência de eventos relacionados ao mesmo incidente.
   
- 