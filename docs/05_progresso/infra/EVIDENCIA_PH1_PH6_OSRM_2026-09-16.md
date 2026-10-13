# Evidencia PH1–PH6 — OSRM Bot_Pan (16/09/2026)

> Execucao operacional na VM067 · Plano humano [`../legados/tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](../legados/tarefas_humanas_osrm_botpan-16_09_26-10_40.md) (legado desde 13/10/2026)

## PH1 — Preparacao

| Item | Resultado |
|------|-----------|
| Cliente OSRM | `bot_pan_backend` em `samu_operacional_net_prod`; DNS `osrm` → OK |
| Health | `snap.backend=auto`, `osrm=up`, `circuit=closed` |
| Branch | `main` @ `6142350` (alinhado `origin/main`) |
| Disco `/` | 244G total · 54G usado · 179G livre · 24% |
| Disco `F:` (`/mnt/f`) | **Nao montado** nesta sessao |
| Backup | `$HOME/VS-vm067-Backup/Bot_Pan/_docsgeral_..._16_09_26.tar.gz` (**2,3G**) · sha256 `ff32f240e57215c5f90eefaa7c164df75bf79657adae041585878bd7c6f0441b` |
| Smoke nearest | `curl http://osrm:5000/nearest/...` → `"code":"Ok"` |

## PH2 — GCP (sem Roads)

| Item | Resultado |
|------|-----------|
| `.env` `GOOGLE_ROADS_API_ENABLED` | `false` |
| Admin `gpsSnapToRoadsEnabled` | `false` |
| Compose default Roads | `false` |
| Chave nova | Nao criada |
| Inventario 30 d console | **Pendente humano** no GCP Console (billing SKU Roads / Directions / Geocoding) — ver checklist abaixo |
| Alerta orcamento | **Pendente humano** (Billing → Budgets no projeto `vitaguard-franca`) |

### Checklist humano GCP (vitaguard-franca `838125757351`)

1. Console → APIs: confirmar **Roads API** desativada.
2. Billing → relatorio 30 d: filtrar SKUs Directions, Geocoding, Roads Route Traveled.
3. Budgets: alerta (ex. 80% do teto mensal).
4. Se SKU Roads > 0: incidente — manter flags OFF.

Ref: [`GCP_VITAGUARD_FRANCA_CHAVES.md`](./GCP_VITAGUARD_FRANCA_CHAVES.md)

## PH3 — Poligono 110 km

| Item | Resultado |
|------|-----------|
| Malha OSRM | `/data/franca-110km.osrm` (bind `samu-operacional/data/osm`) |
| PBF | `franca-110km.osm.pbf` (22M) — **nao** baixado de novo |
| GeoJSON | `franca-110km.geojson` presente |
| Codigo Bot_Pan | `SAMU_SERVICE_RADIUS_KM = 110` em `franca-scope.ts` |
| Centro | `-20.5386, -47.4008` (mesmo contrato CRU) |

## PH4 — Docs

Confirmados: [`RUNBOOK_OSRM_SNAP.md`](./RUNBOOK_OSRM_SNAP.md) · [`DIAGRAMA_GPS_SNAP_OSRM.md`](./DIAGRAMA_GPS_SNAP_OSRM.md) · [`FAQ_OSRM_SNAP.md`](./FAQ_OSRM_SNAP.md)

## PH5 — Comunicacao

Artefatos: [`COMUNICADO_OSRM_PLANTAO_2026-09-16.md`](./COMUNICADO_OSRM_PLANTAO_2026-09-16.md) · FAQ atualizado.

Briefing 30 min: usar comunicado + FAQ; dono OSRM = stack SAMU / plantao TI.

## PH6 — Go-live

Ver [`CHECKLIST_GOLIVE_OSRM_2026-09-16.md`](./CHECKLIST_GOLIVE_OSRM_2026-09-16.md).

### Relatorio Roads=0 (ambiente)

| Fonte | Valor |
|-------|-------|
| Env `GOOGLE_ROADS_API_ENABLED` | false |
| Settings admin snap Google | false |
| Snap operacional | OSRM (`SNAP_BACKEND=auto`) |
| Consumo console 30 d | pendente humano (PH2) |

### Retrospectiva curta

- Rede prod (`*_net_prod`) diverge do nome canonico `samu_operacional_net` — documentado.
- Historico GPS cru gerava cordas fantasmas; mitigado por gap + janela recente na config.
- `F:` ausente no host Linux: backup Windows continua obrigatorio quando o drive estiver montado.
