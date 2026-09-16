# Tentativa 2026-09-16 — Docker backend apt 404 (bullseye-slim)

## Contexto
Apos sync com `main` (snap OSRM + migrate `station_position_snap_road_path`): migrate Prisma OK; rebuild `docker compose build backend frontend` falhou.

## Tentativa
`docker compose build backend frontend` (e retry sem `--no-cache`).

## Falha
Stage runtime `node:20-bullseye-slim`:

```text
E: Failed to fetch .../libcurl4_7.74.0-1.3+deb11u16_amd64.deb  404  Not Found
```

Indice `apt-get update` apontava pacote de security inexistente no CDN.

## Mudanca
Em `Dockerfile.backend`, runtime de `node:20-bullseye-slim` para `node:20-bookworm-slim`.

## Resultado
- Build backend + frontend OK
- `docker compose up -d --force-recreate` OK
- Health: backend `{"ok":true,"db":"ok",...}`, frontend HTTP 200
- Snap permanece `backend=raw` / `osrm=down` (OSRM externo ainda nao ligado neste host)

## Proximo
PH1 do plano OSRM (autorizar cliente compartilhado / rede SAMU) quando for ativar `SNAP_BACKEND=osrm`.
