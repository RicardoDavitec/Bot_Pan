# RN — Snap local OSRM (Bot_Pan)

> Espelho do contrato SAMU `dea1c3b`. Snap so na gravacao; motor OSRM compartilhado (`samu-osrm`).

## Contrato

| ID | Regra |
|----|--------|
| **RN-SNAP-01** | Match/route/nearest e `road_path` so na **gravacao** (`persistPosition`). Overlay GET/SSE le path ja persistido. Nunca OSRM em GET/SSE/poll. |
| **RN-SNAP-02** | Motor: OSRM self-host (`match` / `route` / `nearest`). Sem Google Roads. `GOOGLE_ROADS_API_ENABLED` permanece off. |
| **RN-SNAP-03** | OSRM down ou circuito aberto → GPS cru (`source=raw_gps`). HTTP 2xx (nao 503 no APK). |
| **RN-SNAP-04** | Fora do raio 110 km de Franca: gravar cru, sem API paga. |
| **RN-SNAP-05** | Log: so lat/lng, `source`, station id. Sem PII. |
| **RN-SNAP-06** | Rollback: `SNAP_BACKEND=raw` em <= 15 min. Proibido religar Roads. |

## Constantes (codigo)

- Janela raw: 8 pings; segmento 12 m–15 km; gap max 10 min.
- Guarda desvio: `via > 2.4 * corda` e `via - corda > 80 m`.
- Downsample path: max 80 pontos.
- Centro: `-20.5386, -47.4008`.

## Fora

- Places API, Roads API, segundo container OSRM/Redis no Bot_Pan.
- Unificar npm/codigo com SAMU.
