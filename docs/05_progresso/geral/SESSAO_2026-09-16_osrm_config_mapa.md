# Sessao 2026-09-16 — OSRM prod + config mapa

## Sumario executivo

Sincronizou `main`, aplicou migrate Prisma snap/road_path, rebuild/up Docker (runtime bookworm-slim apos apt 404 bullseye), conectou backend a `samu_operacional_net_prod` com `SNAP_BACKEND=auto`, diagnosticou trilhas laranja HEALTH (historico cru concatenado) e refatorou Configuracoes (checkbox estilo SAMU + gap/janela/pontos no overlay + menu sem submenu).

## Commits da sessao

| SHA | Mensagem |
|-----|----------|
| `533e51b` | feat(backend): snap OSRM match e rastro nas ruas no panico |
| `70ee8ee` | fix(infra): runtime bookworm-slim apos apt 404 no bullseye |
| `db2b80f` | chore(infra): anexar backend a samu_operacional_net_prod |
| *(pendente)* | feat config overlay gap/janela + checkbox SAMU + menu |

## Problemas

- Build backend: apt 404 `libcurl4` em `node:20-bullseye-slim` → trocado para `bookworm-slim`.
- Backend estava em rede vazia `samu_operacional_net`; OSRM real em `samu_operacional_net_prod`.
- Mapa saude: ~12 cordas laranja do mesmo dispositivo = 200 pontos historicos `raw_gps` sem split por gap (nao falha do OSRM ao vivo).

## Decisoes

- Manter exclusoes locais de APK/AAB em `releases/mobile/` (nao commitadas).
- `SNAP_BACKEND=auto` so no `.env` local (nao versionado).
- Defaults overlay: gap 10 min, max 200 pontos, janela recente 120 min ligada.
- Config booleanas no padrao checkbox SAMU (`BoolCheck`).

## Proximas acoes

1. Validar mapa saude apos janela/gap (sem cordas fantasmas).
2. PH2/PH5 plano humano OSRM (GCP / comunicado plantao).
3. Opcional: anexar esta sessao ao Ticket GLPI; backup se necessario.
