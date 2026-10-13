# Anexo PR1 — rede OSRM compartilhada

Bot_Pan nao sobe OSRM. Network externa `samu_operacional_net_prod` (nesta VM) + `OSRM_BASE_URL=http://osrm:5000`.
Smoke: `docker exec bot_pan_backend curl -fsS 'http://osrm:5000/nearest/v1/driving/-47.4007,-20.5389'`
Critério: `/health.snap.osrm=up` com backend anexado a `samu_operacional_net_prod`.
