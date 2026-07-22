# Checklist de execução — realinhamento 3690/3691 (2026-04-23)

## Sumário executivo
Checklist operacional para consolidar o novo roteamento com legado desabilitado:
- Frontend: `panico.franca.sp.gov.br` -> `172.21.31.167:3691`
- Backend/API: `api-panico.franca.sp.gov.br` -> `172.21.31.167:3690`

## Pré-condições
- [ ] DNS e proxy principal já apontam para `172.21.31.167`
  <!-- glpi: plan_start="2026-04-23 13:52:43" plan_end="2026-04-23 14:07:43" real_start="2026-04-23 13:52:43" real_end="2026-04-23 14:07:43" temporal_source="correlated" -->
- [ ] Certificados válidos para `panico.franca.sp.gov.br` e `api-panico.franca.sp.gov.br`
  <!-- glpi: plan_start="2026-04-23 14:07:43" plan_end="2026-04-23 14:12:43" real_start="2026-04-23 14:07:43" real_end="2026-04-23 14:12:43" temporal_source="interpolated" -->
- [ ] Repositório `Bot_Pan` atualizado no servidor
  <!-- glpi: plan_start="2026-04-23 14:12:43" plan_end="2026-04-23 14:17:43" real_start="2026-04-23 14:12:43" real_end="2026-04-23 14:17:43" temporal_source="interpolated" -->
- [ ] Variáveis de ambiente revisadas (`CORS_ORIGINS`, `JWT_SECRET`, `DATABASE_URL`)
  <!-- glpi: plan_start="2026-04-23 14:17:43" plan_end="2026-04-23 14:22:43" real_start="2026-04-23 14:17:43" real_end="2026-04-23 14:22:43" temporal_source="interpolated" -->

## Etapa 1 — Backend (3690)
- [ ] Subir backend em `3690`
  <!-- glpi: plan_start="2026-04-23 14:22:43" plan_end="2026-04-23 14:27:43" real_start="2026-04-23 14:22:43" real_end="2026-04-23 14:27:43" temporal_source="interpolated" -->
- [ ] Validar health local: `curl -fsS http://127.0.0.1:3690/health`
  <!-- glpi: plan_start="2026-04-23 14:27:43" plan_end="2026-04-23 14:32:43" real_start="2026-04-23 14:27:43" real_end="2026-04-23 14:32:43" temporal_source="interpolated" -->
- [ ] Validar health público: `curl -fsS https://api-panico.franca.sp.gov.br/health`
  <!-- glpi: plan_start="2026-04-23 14:32:43" plan_end="2026-04-23 14:47:43" real_start="2026-04-23 14:32:43" real_end="2026-04-23 14:47:43" temporal_source="correlated" -->
- [ ] Conferir logs sem erro de conexão no banco
  <!-- glpi: plan_start="2026-04-23 14:47:43" plan_end="2026-04-23 15:02:43" real_start="2026-04-23 14:47:43" real_end="2026-04-23 15:02:43" temporal_source="correlated" -->

## Etapa 2 — Frontend (3691)
- [ ] Subir frontend em `3691`
  <!-- glpi: plan_start="2026-04-23 15:02:43" plan_end="2026-04-23 17:59:04" real_start="2026-04-23 15:02:43" real_end="2026-04-23 17:59:04" temporal_source="interpolated" -->
- [ ] Validar página local: `curl -I http://127.0.0.1:3691`
  <!-- glpi: plan_start="2026-04-23 17:59:04" plan_end="2026-04-23 20:55:26" real_start="2026-04-23 17:59:04" real_end="2026-04-23 20:55:26" temporal_source="interpolated" -->
- [ ] Validar página pública: abrir `https://panico.franca.sp.gov.br`
  <!-- glpi: plan_start="2026-04-23 20:55:26" plan_end="2026-04-23 21:10:26" real_start="2026-04-23 20:55:26" real_end="2026-04-23 21:10:26" temporal_source="correlated" -->
- [ ] Validar login web e chamadas API no navegador
  <!-- glpi: plan_start="2026-04-23 21:10:26" plan_end="2026-04-23 21:15:26" real_start="2026-04-23 21:10:26" real_end="2026-04-23 21:15:26" temporal_source="interpolated" -->

## Etapa 3 — Mobile
- [ ] Garantir `EXPO_PUBLIC_API_URL=https://api-panico.franca.sp.gov.br`
  <!-- glpi: plan_start="2026-04-23 21:15:26" plan_end="2026-04-23 21:30:26" real_start="2026-04-23 21:15:26" real_end="2026-04-23 21:30:26" temporal_source="correlated" -->
- [ ] Rebuild APK release
  <!-- glpi: plan_start="2026-04-23 21:30:26" plan_end="2026-04-23 23:28:00" real_start="2026-04-23 21:30:26" real_end="2026-04-23 23:28:00" temporal_source="interpolated" -->
- [ ] Instalar APK no dispositivo
  <!-- glpi: plan_start="2026-04-23 23:28:00" plan_end="2026-04-24 01:25:34" real_start="2026-04-23 23:28:00" real_end="2026-04-24 01:25:34" temporal_source="interpolated" -->
- [ ] Validar login no app e envio de evento de pânico
  <!-- glpi: plan_start="2026-04-24 01:25:34" plan_end="2026-04-24 03:23:09" real_start="2026-04-24 01:25:34" real_end="2026-04-24 03:23:09" temporal_source="interpolated" -->

## Etapa 4 — Banco (5432 interno)
- [ ] Confirmar backend conectado ao PostgreSQL interno na rede Docker
  <!-- glpi: plan_start="2026-04-24 03:23:09" plan_end="2026-04-24 03:38:09" real_start="2026-04-24 03:23:09" real_end="2026-04-24 03:38:09" temporal_source="correlated" -->
- [ ] Validar operações de leitura/escrita essenciais (`auth`, `users`, `panic-events`)
  <!-- glpi: plan_start="2026-04-24 03:38:09" plan_end="2026-04-24 03:43:09" real_start="2026-04-24 03:38:09" real_end="2026-04-24 03:43:09" temporal_source="interpolated" -->

## Etapa 5 — Evidências
- [ ] Registrar evidência de health backend
  <!-- glpi: plan_start="2026-04-24 03:43:09" plan_end="2026-04-24 03:48:09" real_start="2026-04-24 03:43:09" real_end="2026-04-24 03:48:09" temporal_source="interpolated" -->
- [ ] Registrar evidência de tela web autenticada
  <!-- glpi: plan_start="2026-04-24 03:48:09" plan_end="2026-04-24 03:53:09" real_start="2026-04-24 03:48:09" real_end="2026-04-24 03:53:09" temporal_source="interpolated" -->
- [ ] Registrar evidência de login mobile bem-sucedido
  <!-- glpi: plan_start="2026-04-24 03:53:09" plan_end="2026-04-24 04:08:09" real_start="2026-04-24 03:53:09" real_end="2026-04-24 04:08:09" temporal_source="correlated" -->
- [ ] Atualizar `docs/CHECKLIST.md` e `docs/CHECKLIST_DIA_A_DIA.md` com status final
  <!-- glpi: plan_start="2026-04-24 04:08:09" plan_end="2026-04-24 10:15:52" real_start="2026-04-24 04:08:09" real_end="2026-04-24 10:15:52" temporal_source="interpolated" -->

## Comandos rápidos sugeridos
```bash
# no servidor Bot_Pan
cd /caminho/Bot_Pan

docker-compose pull || true

docker-compose up -d db

docker-compose up -d backend frontend

curl -fsS http://127.0.0.1:3690/health
curl -fsS https://api-panico.franca.sp.gov.br/health
```

## Critério de conclusão
- Frontend e backend acessíveis nos domínios oficiais
- App mobile autenticando via `api-panico.franca.sp.gov.br`
- Sem dependência ativa do sistema legado
