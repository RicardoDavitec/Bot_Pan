# Checklist de corte — servidor 172.21.31.167

## Sumário executivo
Checklist operacional para executar o corte do Bot_Pan no servidor 172.21.31.167 com portas internas 3690/3691 e proxy externo em 80/443.

## Antes de começar
- [X] SSH aberto no servidor
  <!-- glpi: plan_start="2026-04-06 09:04:56" plan_end="2026-04-10 14:48:42" real_start="2026-04-06 09:04:56" real_end="2026-04-10 14:48:42" temporal_source="interpolated" -->
- [X] Backup completo conferido
  <!-- glpi: plan_start="2026-04-10 14:48:42" plan_end="2026-04-14 20:32:28" real_start="2026-04-10 14:48:42" real_end="2026-04-14 20:32:28" temporal_source="interpolated" -->
- [X] Commit/push já realizados
  <!-- glpi: plan_start="2026-04-14 20:32:28" plan_end="2026-04-19 02:16:14" real_start="2026-04-14 20:32:28" real_end="2026-04-19 02:16:14" temporal_source="interpolated" -->
- [X] Stack local validada
  <!-- glpi: plan_start="2026-04-19 02:16:14" plan_end="2026-04-23 08:00:00" real_start="2026-04-19 02:16:14" real_end="2026-04-23 08:00:00" temporal_source="interpolated" -->
- [X] Informações de Infra confirmadas para proxy 80/443
  <!-- glpi: plan_start="2026-04-23 08:00:00" plan_end="2026-04-23 08:15:00" real_start="2026-04-23 08:00:00" real_end="2026-04-23 08:15:00" temporal_source="correlated" -->

## Passo 1 — Estado atual
- [X] Entrar no servidor
  <!-- glpi: plan_start="2026-04-23 08:15:00" plan_end="2026-04-23 11:11:21" real_start="2026-04-23 08:15:00" real_end="2026-04-23 11:11:21" temporal_source="interpolated" -->
- [X] Identificar a stack legada
  <!-- glpi: plan_start="2026-04-23 11:11:21" plan_end="2026-04-23 14:07:43" real_start="2026-04-23 11:11:21" real_end="2026-04-23 14:07:43" temporal_source="interpolated" -->
- [X] Salvar `.env`, compose e proxy atual
  <!-- glpi: plan_start="2026-04-23 14:07:43" plan_end="2026-04-23 14:22:43" real_start="2026-04-23 14:07:43" real_end="2026-04-23 14:22:43" temporal_source="correlated" -->
- [X] Registrar commit/imagem em uso
  <!-- glpi: plan_start="2026-04-23 14:22:43" plan_end="2026-04-23 14:27:43" real_start="2026-04-23 14:22:43" real_end="2026-04-23 14:27:43" temporal_source="interpolated" -->

## Passo 2 — Nova base
- [X] Copiar o Bot_Pan para o destino de produção
  <!-- glpi: plan_start="2026-04-23 14:27:43" plan_end="2026-04-23 14:32:43" real_start="2026-04-23 14:27:43" real_end="2026-04-23 14:32:43" temporal_source="interpolated" -->
- [X] Validar arquivos de ambiente
  <!-- glpi: plan_start="2026-04-23 14:32:43" plan_end="2026-04-23 14:37:43" real_start="2026-04-23 14:32:43" real_end="2026-04-23 14:37:43" temporal_source="interpolated" -->
- [X] Executar `docker-compose config`
  <!-- glpi: plan_start="2026-04-23 14:37:43" plan_end="2026-04-23 14:52:43" real_start="2026-04-23 14:37:43" real_end="2026-04-23 14:52:43" temporal_source="correlated" -->

## Passo 3 — Banco
- [X] Subir apenas o banco
  <!-- glpi: plan_start="2026-04-23 14:52:43" plan_end="2026-04-23 14:57:43" real_start="2026-04-23 14:52:43" real_end="2026-04-23 14:57:43" temporal_source="interpolated" -->
- [X] Confirmar saúde do container
  <!-- glpi: plan_start="2026-04-23 14:57:43" plan_end="2026-04-23 15:12:43" real_start="2026-04-23 14:57:43" real_end="2026-04-23 15:12:43" temporal_source="correlated" -->
- [X] Validar `SELECT 1`
  <!-- glpi: plan_start="2026-04-23 15:12:43" plan_end="2026-04-25 15:01:57" real_start="2026-04-23 15:12:43" real_end="2026-04-25 15:01:57" temporal_source="interpolated" -->

## Passo 4 — Backend
- [X] Subir backend na porta 3690
  <!-- glpi: plan_start="2026-04-25 15:01:57" plan_end="2026-04-27 14:51:12" real_start="2026-04-25 15:01:57" real_end="2026-04-27 14:51:12" temporal_source="interpolated" -->
- [X] Validar `GET /`
  <!-- glpi: plan_start="2026-04-27 14:51:12" plan_end="2026-04-29 14:40:27" real_start="2026-04-27 14:51:12" real_end="2026-04-29 14:40:27" temporal_source="interpolated" -->
- [X] Validar `GET /health`
  <!-- glpi: plan_start="2026-04-29 14:40:27" plan_end="2026-05-01 14:29:42" real_start="2026-04-29 14:40:27" real_end="2026-05-01 14:29:42" temporal_source="interpolated" -->
- [X] Conferir logs de boot e Prisma
  <!-- glpi: plan_start="2026-05-01 14:29:42" plan_end="2026-05-03 14:18:56" real_start="2026-05-01 14:29:42" real_end="2026-05-03 14:18:56" temporal_source="interpolated" -->

## Passo 5 — Frontend
- [X] Subir frontend na porta 3691
  <!-- glpi: plan_start="2026-05-03 14:18:56" plan_end="2026-05-05 14:08:11" real_start="2026-05-03 14:18:56" real_end="2026-05-05 14:08:11" temporal_source="interpolated" -->
- [X] Validar resposta da página inicial
  <!-- glpi: plan_start="2026-05-05 14:08:11" plan_end="2026-05-07 13:57:26" real_start="2026-05-05 14:08:11" real_end="2026-05-07 13:57:26" temporal_source="interpolated" -->
- [X] Testar consumo do backend
  <!-- glpi: plan_start="2026-05-07 13:57:26" plan_end="2026-05-09 13:46:41" real_start="2026-05-07 13:57:26" real_end="2026-05-09 13:46:41" temporal_source="interpolated" -->

## Passo 6 — Proxy
- [X] Confirmar proxy 80/443 para 3690/3691
  <!-- glpi: plan_start="2026-05-09 13:46:41" plan_end="2026-05-09 14:01:41" real_start="2026-05-09 13:46:41" real_end="2026-05-09 14:01:41" temporal_source="correlated" -->
- [X] Validar HTTP
  <!-- glpi: plan_start="2026-05-09 14:01:41" plan_end="2026-05-09 14:06:41" real_start="2026-05-09 14:01:41" real_end="2026-05-09 14:06:41" temporal_source="interpolated" -->
- [X] Validar HTTPS
  <!-- glpi: plan_start="2026-05-09 14:06:41" plan_end="2026-05-09 14:11:41" real_start="2026-05-09 14:06:41" real_end="2026-05-09 14:11:41" temporal_source="interpolated" -->
- [X] Checar ausência de erro interno
  <!-- glpi: plan_start="2026-05-09 14:11:41" plan_end="2026-05-09 14:16:41" real_start="2026-05-09 14:11:41" real_end="2026-05-09 14:16:41" temporal_source="interpolated" -->

## Rollback
- [X] Banco: restaurar volume ou dump anterior
  <!-- glpi: plan_start="2026-05-09 14:16:41" plan_end="2026-05-09 14:21:41" real_start="2026-05-09 14:16:41" real_end="2026-05-09 14:21:41" temporal_source="interpolated" -->
- [X] Backend: voltar imagem anterior
  <!-- glpi: plan_start="2026-05-09 14:21:41" plan_end="2026-05-09 14:26:41" real_start="2026-05-09 14:21:41" real_end="2026-05-09 14:26:41" temporal_source="interpolated" -->
- [X] Frontend: desligar serviço novo
  <!-- glpi: plan_start="2026-05-09 14:26:41" plan_end="2026-05-09 14:31:41" real_start="2026-05-09 14:26:41" real_end="2026-05-09 14:31:41" temporal_source="interpolated" -->
- [X] Proxy: restaurar regra anterior
  <!-- glpi: plan_start="2026-05-09 14:31:41" plan_end="2026-05-09 14:46:41" real_start="2026-05-09 14:31:41" real_end="2026-05-09 14:46:41" temporal_source="correlated" -->

## Critério de encerramento
- [X] Banco saudável
  <!-- glpi: plan_start="2026-05-09 14:46:41" plan_end="2026-05-09 14:51:41" real_start="2026-05-09 14:46:41" real_end="2026-05-09 14:51:41" temporal_source="interpolated" -->
- [X] Backend respondendo
  <!-- glpi: plan_start="2026-05-09 14:51:41" plan_end="2026-05-09 14:56:41" real_start="2026-05-09 14:51:41" real_end="2026-05-09 14:56:41" temporal_source="interpolated" -->
- [X] Frontend respondendo
  <!-- glpi: plan_start="2026-05-09 14:56:41" plan_end="2026-05-09 15:01:41" real_start="2026-05-09 14:56:41" real_end="2026-05-09 15:01:41" temporal_source="interpolated" -->
- [X] Proxy público funcionando
  <!-- glpi: plan_start="2026-05-09 15:01:41" plan_end="2026-05-09 15:16:41" real_start="2026-05-09 15:01:41" real_end="2026-05-09 15:16:41" temporal_source="correlated" -->
- [X] Rollback conhecido e documentado
  <!-- glpi: plan_start="2026-05-09 15:16:41" plan_end="2026-05-09 15:31:41" real_start="2026-05-09 15:16:41" real_end="2026-05-09 15:31:41" temporal_source="interpolated" -->
