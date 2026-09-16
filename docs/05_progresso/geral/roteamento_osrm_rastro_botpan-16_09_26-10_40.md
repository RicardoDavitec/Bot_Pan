# Plano: OSRM + rastro Bot_Pan (espelho SAMU dea1c3b)

> Criado: 16/09/2026 10:40 · Modulo: `geral` · Fonte: SAMU `teste-sigs-samu-operacional` @ `dea1c3b`
> RN: [`../../01_requisitos/rn_snap_osrm.md`](../../01_requisitos/rn_snap_osrm.md)
> Humano: [`tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](./tarefas_humanas_osrm_botpan-16_09_26-10_40.md)

## Contrato unico

1. Snap/match/route so na gravacao GPS. Overlay le `road_path` gravado.
2. Contingencia = GPS cru. Roads morta.
3. Codigos **PR1–PR5** (este arquivo). OSRM compartilhado com SAMU.
4. Default Git: `SNAP_BACKEND=raw`; canario `auto` apos PH4.

## Organograma

| Code | Titulo | Status |
|------|--------|--------|
| PR1 | Infra cliente OSRM (rede externa) | [x] |
| PR2 | Modulo snap + schema + persistPosition | [x] |
| PR3 | Overlay GET/SSE com path flatten | [x] |
| PR4 | Mapa camera estavel + MAPS_POI_* | [x] |
| PR5 | Canario + alertas + doc M2M | [x] |

## Fases

### PR1 — Infra cliente OSRM

- [x] **PR1** Anexar backend a `samu_operacional_net`; env SNAP/OSRM; smoke `tools/osrm/smoke_test.sh`.
  Criterio: API sobe sem OSRM; nearest centro Ok quando `samu-osrm` up.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-16 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PR2 — Snap + schema

- [x] **PR2** Portar `apps/backend/src/snap/`; Prisma `snapSource` + `roadPath`; `resolveWithSegment` em `persistPosition`/batch; backfill 1o ponto; `/health.snap`.
  Criterio: testes unitarios; OSRM down → `raw_gps` HTTP 2xx.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-17 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PR3 — Overlay

- [x] **PR3** `findMap` + SSE: `path` via `overlayTrackFromRows`; zero OSRM na leitura.
  Criterio: polyline segue ruas quando ha `road_path`; 1o ping orfao ignorado.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-17 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PR4 — Mapa + POI

- [x] **PR4** fitBounds 1x; center estavel; panTo so ao trocar evento; `MAPS_POI_*`; admin Roads OFF + status SNAP.
  Criterio: refresh sessao nao puxa camera; sem Places API.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-18 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PR5 — Canario + M2M

- [x] **PR5** Canario `SNAP_BACKEND=auto` apos PH4; PlantaoAlertService; doc payload path/snapSource.
  Criterio: Roads=0; smoke M2M com path.
  Nota: default Git permanece `raw`; ligar `auto` no `.env` do ambiente teste apos visto PH4.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-19 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->
