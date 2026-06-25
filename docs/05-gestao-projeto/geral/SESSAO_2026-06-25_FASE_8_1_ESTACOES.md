# Sessao 25/06/2026 — Fase 8.1 Estacoes de acompanhamento

## Sumario executivo

Implementada a **Fase 8.1** (estacoes fixas/moveis no mapa ao vivo): backend com modelo `Station`/`StationPosition`, CRUD admin web, rastreador GPS no APK padrao, icones por servico e documentacao operacional. Dois commits publicados em `main`. **Deploy no servidor** tentado com falha de rede (`npm ci` ECONNRESET); **QA 8.1.f** pendente apos deploy.

## Commits publicados (main)

| Commit | Descricao |
|--------|-----------|
| `53aa4af` | feat(backend,web,mobile): fase 8.1 estacoes mapa e rastreador |
| `b89e93c` | feat(web,backend): servico administrativo e icones estacao fixa |

## Entregas

### Backend
- Modelo Prisma `Station`, `StationPosition`, campo `service` (PANIC | HEALTH | ADMINISTRATIVE)
- Migrations: `20260616120000_add_station`, `20260616143000_station_service`
- Modulo `apps/backend/src/stations/` — CRUD admin, `GET /stations/map`, rastreio `POST /stations/me/position`

### Web
- CRUD `/admin/estacoes` com seletor de mapa
- Mapa ao vivo com estacoes, trilha movel e icones por tipo/servico
- Icones moveis: ambulancia (saude), viatura (panico), van admin (administrativo)
- Icones fixos SVG: hospital, delegacia, prefeitura/colunas

### Mobile
- Route group `(station-tracker)` no APK VitaGuard padrao
- GPS a cada 30s via usuario vinculado (`trackerUserId`) — **sem ID de dispositivo dedicado**

### Documentacao
- Checklist 8.1.a–e marcado em `Refinamentos gerais Jun26.md`
- Secao **8.1 — Operacao: rastreio movel e icones**
- Plano 9.3 (refinamentos cuidador) mantido para depois de 8.1

## Problemas registrados

| Problema | Status |
|----------|--------|
| `docker-compose build` no servidor — `npm ci` ECONNRESET | Mitigacao: retry ou `docker build --network=host` |
| QA 8.1.f (estacao fixa + movel em tempo real) | Pendente pos-deploy |

## Decisoes

- Rastreio movel: **mesmo APK**, usuario rastreador vinculado no admin (nao novo role, nao APK separado)
- Painel web no celular: **somente visualizacao**; envio GPS exige app nativo hoje
- Servico **Administrativo** com icone prefeitura (fixa) e van (movel)
- APKs em `releases/mobile/apk/` e `google-services2.json` **fora do git**

## Validacao local

```bash
cd apps/backend && npm run build          # OK (sessao)
cd apps/web && npm run build              # OK antes das alteracoes finais de icones
```

No servidor apos deploy:

```bash
git pull origin main
docker-compose build backend frontend     # ou --network=host se ECONNRESET
docker-compose run --rm backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma
docker-compose up -d backend frontend
curl -fsS http://localhost:3690/health
```

## Proximo passo

1. Concluir **deploy** no servidor (`172.21.31.167` / `~/deploys/Bot_Pan`)
2. Executar **8.1.f QA** — estacoes fixa/movel dos 3 servicos no mapa ao vivo
3. Retomar **9.3** (refinamentos cuidador) conforme plano documentado

## Referencias

- [Refinamentos gerais Jun26.md](./Refinamentos%20gerais%20Jun26.md) — checklist 8.1
- [GUIA_DEPLOY_SERVIDOR_172_21_31_167.md](../infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md)
