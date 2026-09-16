# Plano: Tarefas humanas — OSRM Bot_Pan

> Criado: 16/09/2026 10:40 · Tecnico: [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](./roteamento_osrm_rastro_botpan-16_09_26-10_40.md)

## Organograma

| Code | Titulo | Status |
|------|--------|--------|
| PH1 | Preparacao e governanca | [ ] |
| PH2 | Custo GCP (sem Roads) | [ ] |
| PH3 | Poligono 110 km (reuso SAMU) | [ ] |
| PH4 | Documentacao operacional | [x] |
| PH5 | Comunicacao TI / plantao | [ ] |
| PH6 | Go-live teste e pos | [ ] |

## Fases

### PH1 — Preparacao

- [ ] **PH1** Autorizar cliente OSRM compartilhado; backup Windows `F:\VS-WSL-Backup\Bot_Pan`; auditoria disco; branch a partir de `main`.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-17 18:00" -->

### PH2 — GCP

- [ ] **PH2** Inventario Directions/Geocoding 30 d; confirmar Roads desligada; sem chave nova; alerta orcamento. Nao bloqueia PR3.
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-18 18:00" -->

### PH3 — Dados OSM

- [ ] **PH3** Validar poligono = SAMU 110 km; **nao** baixar PBF novo (malha `samu-osrm`).
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-16 18:00" -->

### PH4 — Docs

- [x] **PH4** Runbook + rollback `SNAP_BACKEND=raw` + diagrama; visto gestor antes do canario PR5.
  Detalhe: [`../infra/RUNBOOK_OSRM_SNAP.md`](../infra/RUNBOOK_OSRM_SNAP.md) · [`../infra/DIAGRAMA_GPS_SNAP_OSRM.md`](../infra/DIAGRAMA_GPS_SNAP_OSRM.md)
  <!-- glpi: plan_start="2026-09-16 10:40" plan_end="2026-09-18 18:00" real_start="2026-09-16 10:40" real_end="2026-09-16 10:50" -->

### PH5 — Comunicacao

- [ ] **PH5** Comunicado (Eventos ao Vivo ganha rastro nas ruas; sem Places); briefing plantao 30 min; FAQ; dono OSRM = stack SAMU.
  <!-- glpi: plan_start="2026-09-17 08:00" plan_end="2026-09-19 18:00" -->

### PH6 — Go-live

- [ ] **PH6** Checklist teste; plantao; relatorio Roads=0; retrospectiva.
  <!-- glpi: plan_start="2026-09-18 08:00" plan_end="2026-09-22 18:00" -->
