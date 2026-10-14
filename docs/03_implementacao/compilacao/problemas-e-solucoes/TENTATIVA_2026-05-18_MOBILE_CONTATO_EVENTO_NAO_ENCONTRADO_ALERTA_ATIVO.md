# Tentativa tecnica — mobile contato com erro de detalhe e alerta fraco

- Data: 2026-05-18
- Escopo: `apps/mobile` + `apps/backend`
- Contexto: contato recebia push e via alerta OPEN na lista, mas ao abrir detalhe aparecia `Evento de emergencia nao encontrado`.

## 1. Tentativa executada

- Revisao do fluxo da tela de recebidos no app:
  - `apps/mobile/app/(tabs)/received/index.tsx`
  - `apps/mobile/app/(tabs)/received/[id].tsx`
  - `apps/mobile/lib/api.ts`
- Revisao das rotas backend de eventos:
  - `apps/backend/src/panic-events/panic-events.controller.ts`
  - `apps/backend/src/panic-events/panic-events.service.ts`
- Revisao de configuracao de push para alerta ativo no mobile.

## 2. Falha ou resultado observado

- Causa raiz do erro de detalhe:
  - A tela do contato chamava `GET /panic-events/:id`.
  - Essa rota e para o dono do evento (`where: { id, userId }`), nao para contato.
  - Resultado: `Evento de emergencia nao encontrado` para contatos validos.
- Observacao funcional adicional:
  - Notificacao sem comportamento forte em foreground (contato nao era "acordado" de forma evidente).

## 3. Mudanca aplicada

### Backend

- Novo endpoint para detalhe de evento recebido por contato:
  - `GET /panic-events/received/:id`
  - Arquivo: `apps/backend/src/panic-events/panic-events.controller.ts`
- Nova regra de autorizacao por vinculo de contato:
  - `findReceivedOne(contactUserId, panicEventId)`
  - Confere se existe `EmergencyContact` com `userId` do dono do evento e `contactUserId` do usuario autenticado.
  - Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`
- Push com prioridade/canal de emergencia:
  - `priority: 'high'`
  - `channelId: 'emergency-alerts'`
  - Arquivo: `apps/backend/src/panic-events/panic-events.service.ts`

### Mobile

- API ganhou rota dedicada para detalhe recebido:
  - `panicEvents.getReceived(id)` -> `/panic-events/received/:id`
  - Arquivo: `apps/mobile/lib/api.ts`
- Tela de detalhe de recebidos passou a usar rota correta:
  - `apps/mobile/app/(tabs)/received/[id].tsx`
- Configuracao global de notificacao para destaque de alerta:
  - `Notifications.setNotificationHandler` com `shouldShowAlert` e `shouldPlaySound`
  - Canal Android `emergency-alerts` com `importance: MAX`, vibracao e som
  - Vibracao em foreground ao receber push com `panicEventId`
  - Arquivo: `apps/mobile/app/_layout.tsx`

## 4. Validacao tecnica

- `npm --workspace apps/backend run build` => OK
- Sem erros de linguagem nos arquivos alterados (Pylance/Problems).

## 5. Proximo item do plano/checklist

- Rebuild do APK com essas alteracoes e reteste E2E:
  1. Usuario dispara PANIC/HEALTH.
  2. Contato recebe push.
  3. Contato abre detalhe em `Alertas` sem erro de evento nao encontrado.
  4. Validar vibracao/som em foreground.
  5. Confirmar fallback SMS via logs quando SLA estourar e gateway estiver configurado.

## 6. Observacao sobre SMS

- O fallback SMS depende de configuracao valida do gateway (`SMS_*` no backend).
- Sem credenciais/endpoint ativos, nao havera disparo real de SMS mesmo com regra de escalonamento pronta.

## 7. Complemento — falha SMS por configuracao ausente

### 7.1 Tentativa executada

- Analise do log `PanicEscalationLog` com status `FAILED` e erro `sms_gateway_not_configured`.
- Revisao do worker de escalonamento:
  - `apps/backend/src/notifications/panic-escalation.worker.ts`
  - `apps/backend/src/notifications/sms-notification.service.ts`

### 7.2 Falha ou resultado observado

- Quando `SMS_ENABLED=false` ou `SMS_GATEWAY_URL` ausente, o worker ainda tentava envio por contato e gravava `SMS_ATTEMPT` com `FAILED`.
- Isso gerava ruido operacional, pois o erro era de infraestrutura/configuracao, nao de entrega real.

### 7.3 Mudanca aplicada

- Antes de processar contatos, o worker passou a validar configuracao SMS.
- Sem configuracao valida:
  - registra um unico log `stage=SMS_NOT_CONFIGURED`
  - `status=SKIPPED`
  - `error=sms_gateway_not_configured`
  - encerra o fallback sem tentativas por contato.

### 7.4 Proximo item do plano/checklist

- Definir no servidor uma das duas estrategias:
  1. Manter SMS desativado conscientemente: `SMS_ENABLED=false`.
  2. Habilitar envio real: `SMS_ENABLED=true` + `SMS_ACCOUNT_SID` + `SMS_AUTH_TOKEN` + `SMS_MESSAGING_SERVICE_SID`.

## 8. Novo teste de 2026-05-19 — evento chegou ao backend, mas lista e SMS nao fecharam o ciclo

### 8.1 Tentativa executada

- Reexecucao do fluxo apos rebuild e reinicializacao dos containers.
- Validacao do evento no backend e no painel web de `Eventos ao Vivo`.
- Teste do app de contato para conferir atualizacao da lista de eventos recebidos.
- Teste de envio de SMS ao numero configurado na cadeia de escalonamento.

### 8.2 Falha ou resultado observado

- O evento foi registrado no banco e empurrado para o frontend administrativo com sucesso.
- A lista do app de contato nao refletiu imediatamente o novo evento recebido.
- O numero de telefone esperado nao recebeu o SMS.

### 8.3 Mudanca aplicada

- `apps/mobile/app/(tabs)/received/index.tsx` passou a recarregar a lista enquanto a tela estiver em foco, para reduzir atraso na aparicao de novos eventos recebidos.

### 8.4 Leitura tecnica

- A falha do app de contato apontava para falta de refresco em tempo real da lista, nao para erro de persistencia do evento.
- A ausencia do SMS continua dependente da configuracao efetiva do provedor no servidor ativo; sem `SMS_ENABLED=true` e credenciais corretas, o worker segue sem disparo real.

### 8.5 Proximo item do plano/checklist

- Rebuild do APK com a lista de recebidos autoatualizada.
- Conferir os logs do worker de escalonamento no servidor para validar se o caminho foi `SMS_NOT_CONFIGURED`, `sms_gateway_http_*` ou outro erro do provedor.
