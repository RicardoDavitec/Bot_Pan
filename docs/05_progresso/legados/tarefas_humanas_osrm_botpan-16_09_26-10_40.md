# Plano: Tarefas humanas — OSRM Bot_Pan

> Criado: 16/09/2026 10:40 · Tecnico: [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](./roteamento_osrm_rastro_botpan-16_09_26-10_40.md)
> Evidencia: [`../infra/EVIDENCIA_PH1_PH6_OSRM_2026-09-16.md`](../infra/EVIDENCIA_PH1_PH6_OSRM_2026-09-16.md)

## Organograma

| Code | Titulo | Status |
|------|--------|--------|
| PH1 | Preparacao e governanca | [x] |
| PH2 | Custo GCP (sem Roads) | [~] |
| PH3 | Poligono 110 km (reuso SAMU) | [x] |
| PH4 | Documentacao operacional | [x] |
| PH5 | Comunicacao TI / plantao | [x] |
| PH6 | Go-live teste e pos | [~] |

Legenda: `[x]` feito nesta maquina · `[~]` feito parcialmente (resta acao humana no Console GCP / briefing presencial / canario OSRM no campo)

## Fases

### PH1 — Preparacao

- [x] **PH1** Autorizar cliente OSRM compartilhado; backup; auditoria disco; branch `main`.
  - Rede: `samu_operacional_net_prod` + `osrm` DNS OK; health `auto/up`.
  - Disco `/`: 24% uso · `F:` nao montado → backup em `$HOME/VS-vm067-Backup/Bot_Pan`.
  - Remontar `F:` e copiar archive quando disponivel.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-17 18:00" real_start="2026-09-16 11:08" real_end="2026-09-16 16:05" -->

### PH2 — GCP

- [~] **PH2** Flags locais Roads OFF confirmadas; inventario/alerta billing **pendente no Console**.
  Detalhe: checklist em evidencia PH2.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-18 18:00" real_start="2026-09-16 15:50" real_end="2026-09-16 16:05" -->

### PH3 — Dados OSM

- [x] **PH3** Validar poligono = SAMU 110 km; **nao** baixar PBF novo (malha `franca-110km`).
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-16 18:00" real_start="2026-09-16 15:50" real_end="2026-09-16 16:00" -->

### PH4 — Docs

- [x] **PH4** Runbook + rollback `SNAP_BACKEND=raw` + diagrama; visto gestor antes do canario PR5.
  Detalhe: [`../infra/RUNBOOK_OSRM_SNAP.md`](../infra/RUNBOOK_OSRM_SNAP.md) · [`../infra/DIAGRAMA_GPS_SNAP_OSRM.md`](../infra/DIAGRAMA_GPS_SNAP_OSRM.md)
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-18 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PH5 — Comunicacao

- [x] **PH5** Comunicado + FAQ plantao; briefing 30 min (roteiro no comunicado).
  Artefato: [`../infra/COMUNICADO_OSRM_PLANTAO_2026-09-16.md`](../infra/COMUNICADO_OSRM_PLANTAO_2026-09-16.md)
  Nota: execucao presencial do briefing permanece com o plantao.
  <!-- glpi: plan_start="2026-09-17 08:00" plan_end="2026-09-19 18:00" real_start="2026-09-16 15:55" real_end="2026-09-16 16:05" -->

### PH6 — Go-live

- [~] **PH6** Checklist + evidencia Roads=0 local; APK USB VitaGuard v2.09 vc50 instalado 17/09 (assinatura debug). Falta billing console e canario OSRM no campo.
  Checklist: [`../infra/CHECKLIST_GOLIVE_OSRM_2026-09-16.md`](../infra/CHECKLIST_GOLIVE_OSRM_2026-09-16.md)
  <!-- glpi: plan_start="2026-09-18 08:00" plan_end="2026-09-22 18:00" real_start="2026-09-16 15:55" real_end="2026-09-17 13:25" -->
