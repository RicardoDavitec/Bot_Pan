# Plano web responsivo — Desktop + Tablet + Smartphone

**Data:** 30/06/26  
**Escopo 1ª fase:** Eventos ao Vivo (`/admin`) + Estações (`/admin/estacoes`)  
**Demais CRUDs:** desktop-first até fase posterior

---

## Breakpoints

| Faixa | Largura | Comportamento |
|-------|---------|---------------|
| Desktop | >= 1200px | Layout atual (sidebar fixa + mapa) |
| Tablet | 768–1199px | Mapa dominante; lista em drawer lateral overlay |
| Smartphone | < 768px | Mapa fullscreen; lista em bottom sheet; bottom nav admin |

Base CSS existente: `@media (max-width: 768px)` em `apps/web/src/styles.css` (empilha sidebar/mapa).

---

## R1 — Eventos ao Vivo (prioridade critica)

**Arquivos:** `events-map-page.tsx`, `events-live-sidebar.tsx`, `events-live-map.tsx`, `styles.css`

| Item | Entrega |
|------|---------|
| R1.1 | Hook `useBreakpoint()` — default sidebar recolhida em tablet/mobile | ✅ |
| R1.2 | Tablet: drawer lateral com backdrop | ✅ |
| R1.3 | Smartphone: bottom sheet (snap ~40% / ~85%) + FAB "Eventos (N)" | ✅ |
| R1.4 | Touch: selecao por clique (nao depender de hover) | ✅ |
| R1.5 | Mapa: `gestureHandling: 'greedy'`; altura `100dvh` + `safe-area-inset` | ✅ |
| R1.6 | Modais fullscreen em < 768px | ✅ |

### Criterios de aceite R1

- [ ] Portrait 390px: mapa visivel sem scroll horizontal
  <!-- glpi: plan_start="2026-06-29 07:45:00" plan_end="2026-06-29 08:00:00" real_start="2026-06-29 07:45:00" real_end="2026-06-29 08:00:00" temporal_source="correlated" -->
- [ ] Toque em evento centraliza mapa
  <!-- glpi: plan_start="2026-06-29 08:00:00" plan_end="2026-06-29 08:15:00" real_start="2026-06-29 08:00:00" real_end="2026-06-29 08:15:00" temporal_source="correlated" -->
- [ ] Alarme + reconhecimento OK em tablet
  <!-- glpi: plan_start="2026-06-29 08:15:00" plan_end="2026-06-29 08:20:00" real_start="2026-06-29 08:15:00" real_end="2026-06-29 08:20:00" temporal_source="interpolated" -->
- [ ] Desktop >= 1200px sem regressao
  <!-- glpi: plan_start="2026-06-29 08:20:00" plan_end="2026-06-29 08:25:00" real_start="2026-06-29 08:20:00" real_end="2026-06-29 08:25:00" temporal_source="interpolated" -->

---

## R2 — Shell admin (mobile)

**Arquivos:** `admin-layout.tsx`, `styles.css`

| Item | Entrega |
|------|---------|
| R2.1 | Bottom nav (< 768px): Eventos, Estacoes, Config, Mais | ✅ |
| R2.2 | Drawer "Mais" para rotas secundarias | ✅ |
| R2.3 | Alvos de toque >= 44px | ✅ |

---

## R3 — Estacoes

**Arquivo:** `admin-stations-page.tsx`, `station-map-picker.tsx`

| Item | Entrega |
|------|---------|
| R3.1 | Formulario 1 coluna em tablet/mobile | ✅ |
| R3.2 | Tabela → cards empilhados em < 768px | ✅ |
| R3.3 | Filtros em drawer/modal no mobile | ✅ |
| R3.4 | Map picker ~40vh em tablet | ✅ |

### Criterios de aceite R3

- [ ] Criar/editar estacao movel + map picker em tablet
  <!-- glpi: plan_start="2026-06-29 08:25:00" plan_end="2026-06-29 08:40:00" real_start="2026-06-29 08:25:00" real_end="2026-06-29 08:40:00" temporal_source="correlated" -->
- [ ] Listar/filtrar estacoes em smartphone
  <!-- glpi: plan_start="2026-06-29 08:40:00" plan_end="2026-06-30 17:40:00" real_start="2026-06-29 08:40:00" real_end="2026-06-30 17:40:00" temporal_source="interpolated" -->

---

## R4 — QA

- Chrome DevTools (iPhone, iPad, Galaxy Tab)
- Teste landscape tablet na URL de producao
- Registrar evidencias em sessao de encerramento

---

## Ordem de execucao

1. R1 (Eventos)
2. R2 + R3 (shell + Estacoes)
3. R4 (QA)

Ver tambem: [Refinamentos gerais Jun26](../geral/Refinamentos%20gerais%20Jun26.md) secao P8.
