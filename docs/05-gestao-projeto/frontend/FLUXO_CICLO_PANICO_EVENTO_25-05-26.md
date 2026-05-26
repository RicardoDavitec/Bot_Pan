# Fluxo completo do ciclo de atendimento — Botão do Pânico

## 1. Sequência de eventos computacionais e humanos

### 1.1. Disparo do pedido de ajuda (evento humano)
- Usuário aciona o botão do pânico no app mobile (ação humana).
- O app solicita permissões de localização e microfone, inicia gravação de áudio e coleta coordenadas.
- O app envia imediatamente um evento para o backend via API REST (`POST /panic-events`), com dados de localização, tipo de evento, modo de disparo e perfil de risco.

### 1.2. Backend — Recepção e registro do evento
- Endpoint: `panic-events.controller.ts` > `create()`
- Serviço: `panic-events.service.ts` > `create()`
- Validações: perfil do usuário, horário, contexto do dispositivo.
- Registro do evento no banco (Prisma).
- Registro de auditoria (AuditService).
- Disparo de notificações para contatos de emergência (push, SMS, etc).
- Emissão de evento SSE para painel web.

### 1.3. Notificação e ciclo de sub-eventos
- App inicia ciclo de sub-eventos (envio periódico de localização enquanto alerta está ativo).
- Sub-eventos são enviados via API e armazenados.
- Fila local de sub-eventos é sincronizada em caso de falha de rede.

### 1.4. Painel web — Espelhamento e acompanhamento
- Painel web (EventsMapPage) recebe eventos em tempo real via SSE (`/panic-events/stream`).
- Operador visualiza, filtra e reconhece eventos.
- Operador pode interagir, marcar evento como encerrado, adicionar observações.
- Status do evento é atualizado no backend e refletido no painel.

### 1.5. Encerramento do ciclo
- Operador encerra o evento no painel web (`PATCH /panic-events/:id/close`).
- Backend atualiza status, registra auditoria e emite atualização SSE.
- App mobile detecta encerramento e encerra ciclo local.
- Logs e relatórios são atualizados.

## 2. Funções, procedimentos e classes envolvidas

### Mobile (React Native)
- `PanicScreen` (componente principal)
  - Funções: `triggerPanic`, `startSubEventCycle`, `flushQueuedSubEvents`, `togglePanicSwitch`
  - API: `sendPanicEvent`, `panicEvents.createSubEvent`, `panicEvents.close`, `panicEvents.getNotificationStatus`

### Backend (NestJS)
- Controller: `PanicEventsController`
  - Métodos: `create`, `findAll`, `findReceived`, `stream`, `findAllForAdmin`, `close`
- Service: `PanicEventsService`
  - Métodos: `create`, `notifyEmergencyContacts`, `events$` (Subject SSE), `close`
- Prisma models: `panicEvent`, `user`, `emergencyContact`, `audit`
- Serviços auxiliares: `AuditService`, `SmsNotificationService`

### Web (React + Vite)
- Página: `EventsMapPage`
  - Funções: ingestão de eventos SSE, filtragem, reconhecimento, encerramento
  - Componentes: `EventsLiveMap`, `EventsLiveSidebar`, `UserDetailModal`
  - API: `/panic-events/stream`, `/panic-events/admin`, `/panic-events/:id/close`

## 3. Fluxograma detalhado do ciclo funcional

```mermaid
flowchart TD
  A[Usuário aciona Botão do Pânico] -->|Evento humano| B[App Mobile envia pedido de ajuda]
  B -->|API REST| C[Backend recebe requisição]
  C -->|Validação e registro| D[Criação de Evento de Emergência]
  D --> E[Notificar operadores]
  E --> E1[Notificação: Push]
  E --> E2[Notificação: Email]
  E --> E3[Notificação: SMS]
  E1 -->|Alerta visual/sonoro| F[Operador recebe e avalia alerta]
  E2 --> F
  E3 --> F
  F -->|Ação no painel| G[Operador interage com painel web]
  G -->|API REST| H[Backend atualiza status do evento]
  H -->|Espelhamento| I[Painel web reflete atualização]
  I -->|Registro| J[Logs e histórico atualizados]
  J -->|Encerramento| K[Operador finaliza atendimento]
  K -->|API REST| L[Backend marca evento como encerrado]
  L -->|Espelhamento| M[Painel web mostra evento encerrado]
  M -->|Registro final| N[Logs e relatórios completos]
```

---

- Documento gerado automaticamente em 25/05/2026.
- Consulte arquivos-fonte e docs para detalhes de implementação.