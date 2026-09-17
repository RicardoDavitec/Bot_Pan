# Checklist go-live OSRM — Bot_Pan (PH6)

> Data: 16/09/2026 · Evidencia: [`EVIDENCIA_PH1_PH6_OSRM_2026-09-16.md`](./EVIDENCIA_PH1_PH6_OSRM_2026-09-16.md)

## Pre-flight

- [x] Backend na rede `samu_operacional_net_prod`
- [x] `SNAP_BACKEND=auto` no ambiente teste
- [x] `GOOGLE_ROADS_API_ENABLED=false`
- [x] Admin Snap Google OFF (`gpsSnapToRoadsEnabled=false`)
- [x] `/health` → `ok`, `db=ok`, `snap.osrm=up`, `circuit=closed`
- [x] Smoke nearest OSRM via `http://osrm:5000` (container backend)
- [x] Overlay: gap 10 min + janela recente 120 min (config sistema)
- [x] Docs: runbook, diagrama, FAQ, comunicado plantao
- [ ] Briefing plantao 30 min realizado (humano)
- [ ] Alerta orcamento GCP criado (humano PH2)
- [ ] Relatorio billing 30 d conferido (humano PH2)

## Teste funcional (canario)

- [x] APK USB VitaGuard v2.09 vc50 instalado 17/09 (assinatura debug; nao substitui canario OSRM)
- [ ] Unidade movel HEALTH envia >= 3 pings com deslocamento
- [ ] `StationPosition.snap_source` = `osrm` (ou `raw_gps` se fora do raio/OSRM down)
- [ ] `road_path` preenchido nos pings com segmento
- [ ] Mapa Eventos ao Vivo: polyline segue rua (nao corda entre missoes antigas)
- [ ] Hub SAMU (opcional): payload `path` presente no live

## Pos go-live

- [ ] Plantao ciente do rollback `SNAP_BACKEND=raw`
- [ ] Se SKU Roads > 0 no billing: incidente imediato
- [ ] Retrospectiva registrada na evidencia PH1–PH6

## Criterio de aceite

Canario OK se: health `osrm=up` + pelo menos um rastro novo com `snap_source=osrm` + Roads flags OFF + plantao informado.
