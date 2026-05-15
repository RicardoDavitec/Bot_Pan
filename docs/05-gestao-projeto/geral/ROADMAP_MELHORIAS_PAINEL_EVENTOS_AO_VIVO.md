# ROADMAP MELHORIAS PAINEL EVENTOS AO VIVO

## Sumário Executivo
Este documento detalha o roadmap completo de melhorias para o painel "Eventos ao Vivo" no admin web, visando aumentar a interatividade e eficiência na gestão de emergências. As ideias foram categorizadas por prioridade e impacto, com estimativas de tempo e dependências técnicas.

**Data de Criação:** 2026-05-15  
**Responsável:** GitHub Copilot  
**Status:** Planejamento - Pronto para Implementação  
**Prazo Estimado:** 20-25 horas totais  

## Contexto
O painel atual exibe eventos em tempo real via SSE, mas carece de funcionalidades interativas para resposta rápida a emergências. Este roadmap propõe 7 categorias de melhorias, priorizadas por impacto crítico na resposta a emergências.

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

## Próximos Passos
1. Revisar prioridades com stakeholders
2. Estimar recursos necessários
3. Planejar sprints de implementação
4. Atualizar este documento com progresso

## Notas Adicionais
- Estimativas de tempo são aproximadas para desenvolvedor experiente
- Prioridades podem ser ajustadas baseado em feedback de usuários
- Manter compatibilidade com versão mobile existente