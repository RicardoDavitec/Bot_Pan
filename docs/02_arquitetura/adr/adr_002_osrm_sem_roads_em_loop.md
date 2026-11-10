---
id: ADR-002
tipo: adr
titulo: "OSRM na gravacao sem Roads em loop"
codigo: F1.S90.P2
status: aprovado
versao: 1.0.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# ADR – OSRM na gravacao sem Roads em loop

## Contexto

Incidente 08/2026: Snap to Roads em leituras/poll gerou custo extremo (SKU Roads). Regra de produto: rastro = GPS; matching só na gravação.

## Decisão

Usar OSRM self-host para match/route/nearest **somente na gravação**; manter `GOOGLE_ROADS_API_ENABLED` off; overlay GET/SSE lê path já persistido. Ver RN-002 / `rn_snap_osrm.md`.

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens |
|---|---|---|
| Google Roads em toda leitura | Path “bonito” | Custo e incidente fiscal |
| Sem matching | Zero custo de snap | Rastro cru menos alinhado à via |
| Roads só no GET | Parece barato | Ainda escala com poll/SSE |

## Consequências

- Dependência do container/serviço OSRM compartilhado
- Fallback GPS cru se OSRM down (RN-SNAP-03)
- Proibido religar Roads “por precaução”
