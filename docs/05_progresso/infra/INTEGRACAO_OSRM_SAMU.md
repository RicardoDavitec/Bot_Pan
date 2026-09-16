# Integracao OSRM compartilhado — Bot_Pan x SAMU

## Rede

Bot_Pan backend entra na network externa `samu_operacional_net` (criada pelo Compose SAMU):

```yaml
networks:
  samu_operacional_net:
    external: true
    name: samu_operacional_net
```

`OSRM_BASE_URL=http://osrm:5000` (hostname Compose do servico `osrm` no SAMU).

Porta host `127.0.0.1:5000` permanece so localhost (debug/smoke).

## M2M — payload enriquecido

`GET /stations/map` (scope `stations:read`) passa a incluir por estacao movel:

- `positionTrail`: pontos `{ latitude, longitude, capturedAt, snapSource? }`
- `path`: geometria de rua flatten `{ latitude, longitude }[]` (sem chamar OSRM)

Hub SAMU (`GET /production/bot-pan/live`) ja consome o mapa; pode desenhar `path` quando presente.

## Auth

Sem mudanca de scopes. Continua `events:read,stations:read`.

## Proibido

- Segundo OSRM no Compose Bot_Pan.
- Snap no GET/SSE (custo / RN-SNAP-01).
