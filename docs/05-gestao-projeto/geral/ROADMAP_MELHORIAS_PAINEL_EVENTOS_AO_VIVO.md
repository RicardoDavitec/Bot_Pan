# ROADMAP MELHORIAS PAINEL EVENTOS AO VIVO

## Sumário Executivo
Este documento detalha o roadmap completo de melhorias para o painel "Eventos ao Vivo" no admin web, visando aumentar a interatividade e eficiência na gestão de emergências. As ideias foram categorizadas por prioridade e impacto, com estimativas de tempo e dependências técnicas.

**Data de Criação:** 2026-05-15  
**Responsável:** GitHub Copilot  
**Status:** Planejamento - Pronto para Implementação  
**Prazo Estimado:** 20-25 horas totais  

## Contexto
O painel atual exibe eventos em tempo real via SSE, mas carece de funcionalidades interativas para resposta rápida a emergências. Este roadmap propõe 7 categorias de melhorias, priorizadas por impacto crítico na resposta a emergências.

## Alerta de Contatos Com App Fechado

### Diagnóstico Objetivo (Estado Atual)
- Backend já envia push para contatos vinculados quando cria evento em `panic-events.service.ts`.
- Fluxo atual usa Expo Push Token salvo em `DeviceToken` e registra tentativas em `PanicNotificationLog`.
- O app mobile já registra token via `registerPushTokenIfPossible()` após login/cadastro.
- Resultado: já existe aviso mesmo com app fechado, desde que o token esteja válido e o SO permita notificação.

### Limite Técnico Importante
- SSH/SSE resolve painel web e operação interna, mas não é canal confiável para entrega ao contato final.
- Push isolado não garante 100% de entrega (permissão negada, app desinstalado, token expirado, bloqueio de bateria/operadora).
- Para requisito de garantia real, é necessário fluxo multicanal com confirmação e escalonamento.

### Estratégia Recomendada (Garantia Operacional)
1. Nível 1: Push imediato (0-5s)
   - Disparo automático para todos os tokens ativos dos contatos vinculados.
   - Persistir `delivery_ticket_id` e `provider_response` no log para auditoria.
2. Nível 2: Confirmação de recebimento (30-60s)
   - Contacto confirma no app (read receipt) ou por link seguro de confirmação.
   - Se não houver confirmação, iniciar escalonamento.
3. Nível 3: Escalonamento multicanal (60-180s)
   - SMS com resumo do evento e link seguro.
   - Ligação automatizada (voz/TTS) para contatos prioritários.
   - WhatsApp template (quando houver consentimento e provedor homologado).
4. Nível 4: Escalonamento institucional (3-5min)
   - Sem confirmação dos contatos, acionar fila administrativa e protocolo municipal (quando habilitado).

### Parâmetros Configuráveis no Backend
- Os tempos de SLA devem ser administráveis em **Configurações do Sistema**.
- O box de parâmetros foi ampliado para **Parâmetros de Operação e Escalonamento**.
- Variáveis inicialmente previstas:
  - `panicEscalationSlaSeconds`
  - `healthEscalationSlaSeconds`
- Esses valores servem como fonte única para a futura camada de orquestração e fallback.

### Novos Itens Críticos (Adicionar ao Backlog)
- [x] **Webhook de Recibo de Push (Expo Receipts)**
  - Descrição: Consumir receipts assíncronos para distinguir `enviado`, `entregue`, `token_invalido`, `erro_permanente`.
  - Tempo: 4h
  - Dependências: Scheduler/worker, tabela de recibos, rotina de limpeza de token inválido.
  - Arquivos: `apps/backend/src/notifications/`, `apps/backend/prisma/schema.prisma`
  - Status: worker de receipts implementado com limpeza automática de token inválido.

- [ ] **Orquestrador de Escalonamento por SLA**
  - Descrição: Motor de regras por tempo para reenvio push + fallback SMS/voz/WhatsApp.
  - Tempo: 8h
  - Dependências: fila assíncrona (BullMQ/Redis), provedores externos, idempotência por evento.
  - Arquivos: `apps/backend/src/notifications/`, `apps/backend/src/scheduler/`, `docs/05-gestao-projeto/infra/`
  - Status: escalonamento básico implementado via worker, parâmetros configuráveis e fallback SMS configurável; falta homologar provedor e evoluir para voz/WhatsApp.

- [ ] **Política de Prioridade de Contatos**
  - Descrição: Definir ordem (Contato 1, 2, 3), janela de espera e regra de escalonamento paralela/sequencial.
  - Tempo: 3h
  - Dependências: ajuste de modelo `EmergencyContact`, tela de configuração no app/admin.
  - Arquivos: `apps/backend/prisma/schema.prisma`, `apps/mobile/app/(tabs)/contacts.tsx`, `apps/web/src/pages/admin/`

- [ ] **Canal Fora do App (Link Seguro de Confirmação)**
  - Descrição: URL temporária assinada para confirmar ciência sem abrir o app.
  - Tempo: 5h
  - Dependências: assinatura JWT curta, endpoint público controlado, rate limit.
  - Arquivos: `apps/backend/src/panic-events/`, `apps/web/src/pages/public/`, `docs/SECURITY.md`

- [ ] **Métricas de Confiabilidade de Aviso**
  - Descrição: SLO de notificação (tempo até primeira confirmação, taxa de entrega por canal, taxa de fallback).
  - Tempo: 4h
  - Dependências: analytics + dashboard operacional.
  - Arquivos: `apps/backend/src/analytics/`, `apps/web/src/pages/admin/dashboard.tsx`

## Checklist de Implementação

### 🔴 PRIORIDADE CRÍTICA (Impacto Alto - Resposta Imediata)
- [ ] **Indicador de Urgência por Tempo**
  - Descrição: Cor da linha muda baseada no tempo decorrido (verde <5min, amarelo 5-15min, vermelho >15min)
  - Tempo: 1h
  - Dependências: CSS dinâmico, timer SSE
  - Arquivos: `apps/web/src/pages/admin/admin-events-page.tsx`

- [ ] **Filtro por Status "SEM_RESPOSTA"**
  - Descrição: Eventos sem reconhecimento em X minutos destacados automaticamente
  - Tempo: 1h
  - Dependências: Lógica de filtro, SSE updates
  - Arquivos: `apps/web/src/pages/admin/admin-events-page.tsx`

- [ ] **Read Receipt Table + SSE**
  - Descrição: Nova tabela PanicEventReadReceipt com eventos de leitura via SSE
  - Tempo: 4h
  - Dependências: Schema Prisma, backend SSE, frontend table
  - Arquivos: `schema.prisma`, `apps/backend/src/panic-events/`, `apps/web/src/pages/admin/`

- [ ] **Alarme se Nenhum Contato Reconhecer**
  - Descrição: Scheduler + notificação admin se evento ficar sem resposta >10min
  - Tempo: 5h
  - Dependências: Scheduler backend, notificações web
  - Arquivos: `apps/backend/src/scheduler/`, `apps/web/src/components/notifications/`

### 🟡 PRIORIDADE ALTA (Impacto Médio-Alto - Usabilidade)
- [ ] **Implementar Nome + Telefone do Usuário**
  - Descrição: Adicionar ao SSE select e coluna na tabela web
  - Tempo: 2h
  - Dependências: Join User no SSE, coluna table
  - Arquivos: `apps/backend/src/panic-events/panic-events.service.ts`, `apps/web/src/pages/admin/admin-events-page.tsx`

- [ ] **Ações Rápidas**
  - Descrição: Botões para escalar, marcar resolvido, chamar contatos
  - Tempo: 2h
  - Dependências: Actions backend, UI buttons
  - Arquivos: `apps/backend/src/panic-events/`, `apps/web/src/pages/admin/admin-events-page.tsx`

### 🟢 PRIORIDADE MÉDIA (Impacto Médio - Funcionalidades Extras)
- [ ] **Mapa Integrado**
  - Descrição: Web Maps API para últimas localizações conhecidas
  - Tempo: 4h
  - Dependências: Maps API (Google/Leaflet), geolocalização user
  - Arquivos: `apps/web/src/components/map/`, `apps/backend/src/user/user.service.ts`

- [ ] **Histórico do Usuário**
  - Descrição: Popup com últimos eventos + contatos do usuário
  - Tempo: 2h
  - Dependências: Modal component, API histórico
  - Arquivos: `apps/web/src/components/modal/`, `apps/backend/src/user/`

### 🔵 PRIORIDADE BAIXA (Impacto Baixo - Melhorias Futuras)
- [ ] **Notificações Push para Admins**
  - Descrição: Push notifications no browser para novos eventos
  - Tempo: 3h
  - Dependências: Service Worker, Notification API
  - Arquivos: `apps/web/public/sw.js`, `apps/web/src/hooks/useNotifications.ts`

- [ ] **Dashboard com Métricas**
  - Descrição: Gráficos de tempo resposta, eventos por dia, etc.
  - Tempo: 6h
  - Dependências: Charts library (Chart.js), API métricas
  - Arquivos: `apps/web/src/pages/admin/dashboard.tsx`, `apps/backend/src/analytics/`

- [ ] **Modo Offline**
  - Descrição: Cache local de eventos para continuidade offline
  - Tempo: 4h
  - Dependências: IndexedDB, Service Worker
  - Arquivos: `apps/web/src/hooks/useOfflineStorage.ts`

- [ ] **Integração com Serviços Externos**
  - Descrição: Chamada automática para emergência (polícia, ambulância)
  - Tempo: 8h
  - Dependências: APIs externas, configuração segura
  - Arquivos: `apps/backend/src/external-services/`, `docs/SECURITY.md`

## Dependências Técnicas
- **Backend:** NestJS, Prisma, RxJS (SSE)
- **Frontend:** React, TypeScript, Tailwind CSS
- **Database:** PostgreSQL via Prisma
- **APIs Externas:** Maps API, Notification services (opcional)

## Critérios de Aceitação
- [ ] Todas funcionalidades testadas em ambiente dev
- [ ] Documentação atualizada em docs/
- [ ] Performance SSE mantida (<100ms latência)
- [ ] UI responsiva em mobile/desktop
- [ ] Segurança: dados sensíveis protegidos
- [ ] Notificação de contato com evidência de entrega/erro por canal
- [ ] Escalonamento automático ativo quando não houver confirmação no SLA
- [ ] Taxa de confirmação dentro do SLO definido para PANIC e HEALTH

## Próximos Passos
1. Homologar provedor SMS e validar envio em ambiente real
2. Expandir para voz/WhatsApp após homologação operacional
3. Atualizar este documento com progresso e métricas reais de entrega

## Notas Adicionais
- Estimativas de tempo são aproximadas para desenvolvedor experiente
- Prioridades podem ser ajustadas baseado em feedback de usuários
- Manter compatibilidade com versão mobile existente