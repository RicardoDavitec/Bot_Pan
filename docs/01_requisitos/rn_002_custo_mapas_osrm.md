---
id: RN-002
tipo: regra_negocio
titulo: "Custo de mapas e OSRM na gravacao"
codigo: F1.S90.P1
status: aprovado
versao: 1.0.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# Custo de mapas e OSRM na gravacao

## Enunciado

Rastro = pontos GPS crus na leitura. Sem API paga de mapa em poll, SOS ou GET. Match/route/nearest e `road_path` só na **gravação** (`persistPosition`), motor OSRM self-host; Google Roads permanece desligado (`GOOGLE_ROADS_API_ENABLED` off). OSRM down → GPS cru.

## Fonte

- `Regras_de_negocio_botao_do_panico.md` — **RN-BP-05**
- `docs/01_requisitos/rn_snap_osrm.md` — **RN-SNAP-01** … **RN-SNAP-06**
- Incidente de custo 08/2026 (Roads) citado no `RESUMO_EXECUTIVO.md`

## Exceções

Nenhuma para religar Roads. Rollback documentado: `SNAP_BACKEND=raw` em ≤ 15 min (RN-SNAP-06).
