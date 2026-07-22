# ROADMAP MELHORIAS PAINEL EVENTOS AO VIVO

## Sumario Executivo
Este documento consolida o plano aprovado para migrar o painel "Eventos ao Vivo" para a tela principal do frontend admin, com layout inspirado no Google Maps e foco em operacao de emergencia.

Data de criacao: 2026-05-15  
Ultima revisao: 2026-05-19  
Responsavel: GitHub Copilot  
Status: Planejamento revisado e pronto para implementacao  
Prazo estimado deste ciclo: 30-35 horas  

## Escopo Validado com Stakeholder
Decisoes aprovadas para este ciclo:

1. Layout mobile: drawer horizontal lateral (esquerda), com mapa em destaque.
2. Icones de evento: SVG customizado (PANIC e HEALTH).
3. Acao "Reconhecer": envio imediato ao backend.
4. Estrutura: EventSidebar integrada ao layout/menu existente.
5. Popup de evento: versao basica (nome, tipo, status, tempo, localizacao).

## Contexto e Estado Atual do Projeto

### Frontend admin (hoje)
- Existe pagina dedicada `apps/web/src/pages/admin/admin-events-page.tsx` em `/admin/eventos`.
- A pagina consome SSE (`/api/panic-events/stream`) e possui fallback por polling.
- A visualizacao atual e tabular, com dados de latitude/longitude e status.
- Ja existe acao de reconhecimento no fluxo atual.
- Nao existe componente de mapa integrado.
- Nao existe sidebar do painel de eventos com recolher/expandir no formato desejado.

### Itens ja feitos ou parciais no roadmap anterior
- Feito: infraestrutura de SSE para eventos ao vivo no web admin.
- Feito: alarme visual/sonoro para novos eventos no painel atual.
- Parcial: filtro de tipo de evento (PANIC/HEALTH); falta filtro operacional "sem resposta".
- Parcial: acao rapida de reconhecimento; faltam acoes operacionais complementares.
- Pendente: migracao do painel para a tela principal `/admin`.

## Objetivo da Migracao
Substituir o foco da tela principal do menu "Painel Administrativo Safe Vida" para um painel operacional centrado em mapa, com os eventos ao vivo como experiencia principal de uso.

Resultado esperado:

1. `/admin` passa a ser o painel de eventos com mapa.
2. O dashboard de cards atual migra para `/admin/dashboard`.
3. Lista/tabular deixa de dominar a tela e vira painel lateral otimizado.
4. Interacao principal ocorre por clique/hover em pontos do mapa.

## Arquitetura Alvo (Ciclo Atual)

### Frontend
Novos componentes previstos:

- `apps/web/src/pages/admin/events-map-page.tsx`
- `apps/web/src/components/map/map-container.tsx`
- `apps/web/src/components/sidebar/event-sidebar.tsx`
- `apps/web/src/hooks/use-event-map.ts`
- `apps/web/src/assets/icons/panic-marker.svg`
- `apps/web/src/assets/icons/health-marker.svg`

Arquivos principais a ajustar:

- `apps/web/src/main.tsx` (rotas)
- `apps/web/src/layouts/admin-layout.tsx` (integracao sidebar)
- `apps/web/package.json` (dependencias Google Maps)
- `apps/web/README_ADMIN_CONFIG.md` (configuracao API key)

### Backend
Sem mudanca de contrato SSE neste ciclo inicial. Reutilizar endpoint e payload atual para reduzir risco de regressao.

## Roadmap por Fase

### Fase 1 - Setup e estrutura base (5h)
1. Instalar e configurar biblioteca de mapa (Google Maps).
2. Criar pagina base `events-map-page.tsx`.
3. Migrar rotas: `/admin` vira mapa, `/admin/dashboard` recebe home antiga.
4. Configurar variavel `VITE_GOOGLE_MAPS_API_KEY` e documentacao.

### Fase 2 - Mapa e marcadores operacionais (8h)
1. Renderizar marcadores por evento ativo.
2. Aplicar icones SVG distintos para PANIC e HEALTH.
3. Implementar `InfoWindow` basica no clique/hover.
4. Auto-fit de bounds para eventos ativos.
5. Reutilizar SSE atual e atualizar mapa em tempo real.

### Fase 3 - Sidebar lateral recolhivel (7h)
1. Criar EventSidebar integrada ao layout existente.
2. Estado expandido/recolhido com botao visual equivalente ao comportamento solicitado.
3. Lista compacta de eventos com filtros operacionais.
4. Acao de reconhecimento imediata no item selecionado.

### Fase 4 - Interacao e urgencia visual (6h)
1. Sincronizar clique/hover entre mapa e lista.
2. Indicador de urgencia por tempo sem resposta:
   - verde: < 5 min
   - amarelo: 5-15 min
   - vermelho: > 15 min
3. Tratar transicoes de status (OPEN, ACKNOWLEDGED, RESOLVED) no mapa e na lista.

### Fase 5 - QA, responsividade e ajustes (4h)
1. Validar desktop/tablet/mobile.
2. Medir comportamento com carga de eventos simultaneos.
3. Ajustar UX para reduzir poluicao visual da area de mapa.
4. Atualizar documentacao de configuracao.

### Fase 6 - Consolidacao e limpeza (3h)
1. Finalizar reposicionamento do dashboard legado em `/admin/dashboard`.
2. Atualizar menu para refletir nova ordem de uso.
3. Revisar checklist de aceite e registrar pendencias para fase seguinte.

## Timeline Refinada (Plano de Execucao)

Blocos sugeridos para o dia de inicio:

- Bloco 1 (08:00-10:00 | 2h): setup mapa, rotas base e variavel de ambiente.
- Bloco 2 (10:00-12:30 | 2.5h): map container, marcadores SVG e popup basico.
- Bloco 3 (13:30-16:00 | 2.5h): sidebar lateral recolhivel integrada ao layout atual.
- Bloco 4 (16:00-18:00 | 2h): sincronizacao mapa/lista e urgencia por tempo.
- Bloco 5 (18:00-19:00 | 1h): responsividade mobile com drawer horizontal.
- Bloco 6 (19:00-20:00 | 1h): QA funcional (SSE, filtro, reconhecer).
- Bloco 7 (20:00-21:00 | 1h): ajustes finais e documentacao de status.

Total alvo dia 1: 12h (MVP operacional).  
Buffer recomendado: +2h para refinamento visual/performance.

## Checklist de Implementacao Atualizado

### Prioridade critica
- [ ] Migrar painel de `/admin/eventos` para `/admin`.
  <!-- glpi: plan_start="2026-05-14 07:45:00" plan_end="2026-05-14 08:00:00" real_start="2026-05-14 07:45:00" real_end="2026-05-14 08:00:00" temporal_source="correlated" -->
- [ ] Implementar mapa como area principal da tela.
  <!-- glpi: plan_start="2026-06-29 07:45:00" plan_end="2026-06-29 08:00:00" real_start="2026-06-29 07:45:00" real_end="2026-06-29 08:00:00" temporal_source="correlated" -->
- [ ] Implementar EventSidebar recolhivel integrada ao layout atual.
  <!-- glpi: plan_start="2026-06-29 08:00:00" plan_end="2026-06-29 08:15:00" real_start="2026-06-29 08:00:00" real_end="2026-06-29 08:15:00" temporal_source="correlated" -->
- [ ] Reduzir tabela/lista para modo compacto sem competir com mapa.
  <!-- glpi: plan_start="2026-06-29 08:15:00" plan_end="2026-06-29 08:30:00" real_start="2026-06-29 08:15:00" real_end="2026-06-29 08:30:00" temporal_source="correlated" -->
- [ ] Habilitar interacao hover/clique do ponto do mapa para evidenciar evento.
  <!-- glpi: plan_start="2026-06-29 08:30:00" plan_end="2026-06-29 08:45:00" real_start="2026-06-29 08:30:00" real_end="2026-06-29 08:45:00" temporal_source="correlated" -->
- [ ] Aplicar urgencia por tempo sem resposta.
  <!-- glpi: plan_start="2026-06-29 08:45:00" plan_end="2026-06-29 08:50:00" real_start="2026-06-29 08:45:00" real_end="2026-06-29 08:50:00" temporal_source="interpolated" -->

### Prioridade alta
- [ ] Garantir acao de reconhecimento imediata no novo layout.
  <!-- glpi: plan_start="2026-06-29 08:50:00" plan_end="2026-06-29 09:05:00" real_start="2026-06-29 08:50:00" real_end="2026-06-29 09:05:00" temporal_source="correlated" -->
- [ ] Exibir nome e dados essenciais do usuario no popup/lista.
  <!-- glpi: plan_start="2026-06-29 09:05:00" plan_end="2026-06-29 09:20:00" real_start="2026-06-29 09:05:00" real_end="2026-06-29 09:20:00" temporal_source="correlated" -->
- [ ] Manter latencia e estabilidade da atualizacao SSE.
  <!-- glpi: plan_start="2026-06-29 09:20:00" plan_end="2026-08-09 09:05:00" real_start="2026-06-29 09:20:00" real_end="2026-08-09 09:05:00" temporal_source="interpolated" -->

### Prioridade media
- [ ] Clustering para agrupamento visual de eventos proximos.
  <!-- glpi: plan_start="2026-08-09 09:05:00" plan_end="2026-08-09 09:20:00" real_start="2026-08-09 09:05:00" real_end="2026-08-09 09:20:00" temporal_source="correlated" -->
- [ ] Melhorias de acessibilidade e contraste operacional.
  <!-- glpi: plan_start="2026-08-09 09:20:00" plan_end="2026-08-09 09:35:00" real_start="2026-08-09 09:20:00" real_end="2026-08-09 09:35:00" temporal_source="correlated" -->
- [ ] Ajustes finos de navegacao em tablet/mobile.
  <!-- glpi: plan_start="2026-08-09 09:35:00" plan_end="2026-08-09 09:50:00" real_start="2026-08-09 09:35:00" real_end="2026-08-09 09:50:00" temporal_source="correlated" -->

## Dependencias Tecnicas
- Backend: NestJS, Prisma, RxJS (SSE)
- Frontend: React, TypeScript, CSS customizada
- Banco: PostgreSQL via Prisma
- API externa: Google Maps API

## Criterios de Aceitacao deste Ciclo
- [ ] `/admin` abre diretamente no painel de mapa ao vivo.
  <!-- glpi: plan_start="2026-08-09 09:50:00" plan_end="2026-08-09 10:05:00" real_start="2026-08-09 09:50:00" real_end="2026-08-09 10:05:00" temporal_source="correlated" -->
- [ ] `/admin/dashboard` preserva o dashboard anterior.
  <!-- glpi: plan_start="2026-08-09 10:05:00" plan_end="2026-08-09 10:20:00" real_start="2026-08-09 10:05:00" real_end="2026-08-09 10:20:00" temporal_source="correlated" -->
- [ ] Pontos PANIC/HEALTH aparecem com icones intuitivos e distintos.
  <!-- glpi: plan_start="2026-08-09 10:20:00" plan_end="2026-08-09 10:35:00" real_start="2026-08-09 10:20:00" real_end="2026-08-09 10:35:00" temporal_source="correlated" -->
- [ ] Hover/clique no mapa evidencia evento no painel lateral e vice-versa.
  <!-- glpi: plan_start="2026-08-09 10:35:00" plan_end="2026-08-09 10:50:00" real_start="2026-08-09 10:35:00" real_end="2026-08-09 10:50:00" temporal_source="correlated" -->
- [ ] Botao de recolher/expandir sidebar funciona de forma clara no desktop.
  <!-- glpi: plan_start="2026-08-09 10:50:00" plan_end="2026-08-09 11:05:00" real_start="2026-08-09 10:50:00" real_end="2026-08-09 11:05:00" temporal_source="correlated" -->
- [ ] Em mobile, drawer lateral horizontal e usavel sem poluir o mapa.
  <!-- glpi: plan_start="2026-08-09 11:05:00" plan_end="2026-08-09 11:20:00" real_start="2026-08-09 11:05:00" real_end="2026-08-09 11:20:00" temporal_source="correlated" -->
- [ ] Acao "Reconhecer" atualiza backend e interface em tempo real.
  <!-- glpi: plan_start="2026-08-09 11:20:00" plan_end="2026-08-09 11:35:00" real_start="2026-08-09 11:20:00" real_end="2026-08-09 11:35:00" temporal_source="correlated" -->
- [ ] Documentacao operacional atualizada em `docs/`.
  <!-- glpi: plan_start="2026-08-09 11:35:00" plan_end="2026-08-09 11:50:00" real_start="2026-08-09 11:35:00" real_end="2026-08-09 11:50:00" temporal_source="correlated" -->

## Proximos Passos Escolhiveis (Extras apos MVP)
1. Trilha de localizacao por usuario (timeline visual no mapa).
2. Notificacao desktop para eventos criticos.
3. Exportacao CSV de eventos filtrados.
4. Popup avancado com historico dos 3 ultimos eventos do usuario.
5. Modo noturno operacional para monitoramento continuo.
6. Heatmap para concentracao de eventos por faixa de horario.

## Trilha Paralela de Confiabilidade de Notificacao (Backend)
Esta trilha continua valida e paralela ao trabalho de UX do painel:

- [x] Webhook de recibos push (Expo receipts) implementado.
  <!-- glpi: plan_start="2026-08-09 11:50:00" plan_end="2026-08-09 12:05:00" real_start="2026-08-09 11:50:00" real_end="2026-08-09 12:05:00" temporal_source="correlated" -->
- [ ] Orquestrador de escalonamento por SLA (evolucao para voz/WhatsApp).
  <!-- glpi: plan_start="2026-08-09 12:05:00" plan_end="2026-08-11 11:50:00" real_start="2026-08-09 12:05:00" real_end="2026-08-11 11:50:00" temporal_source="interpolated" -->
- [ ] Politica de prioridade de contatos.
  <!-- glpi: plan_start="2026-08-11 11:50:00" plan_end="2026-08-11 12:05:00" real_start="2026-08-11 11:50:00" real_end="2026-08-11 12:05:00" temporal_source="correlated" -->
- [ ] Link seguro fora do app para confirmacao.
  <!-- glpi: plan_start="2026-08-11 12:05:00" plan_end="2026-08-11 12:32:04" real_start="2026-08-11 12:05:00" real_end="2026-08-11 12:32:04" temporal_source="interpolated" -->
- [ ] Metricas de confiabilidade por canal e SLO.
  <!-- glpi: plan_start="2026-08-11 12:32:04" plan_end="2026-08-11 12:59:08" real_start="2026-08-11 12:32:04" real_end="2026-08-11 12:59:08" temporal_source="interpolated" -->

## Riscos e Duvidas para Revisao Continua
1. Definir limite operacional de marcadores simultaneos sem degradar UX.
2. Confirmar politica de exibicao para eventos resolvidos no mapa (ocultar ou manter acinzentado).
3. Definir regra de auto-centralizacao quando houver multiplos eventos concorrentes.
4. Alinhar evolucao do popup basico para popup avancado sem ampliar escopo do MVP.