# Plano: melhorias Google APIs + APK (independentes do SAMU)

> Criado: 26/08/2026 16:38 · Modulo: `geral` · Arquivo: `melhorias_google_apk_independentes-26_08_26-16_38.md`
> Requisitos: disciplina de custo Maps em `.cursor/rules/custo-apis-maps-gcp.mdc` e `docs/05_progresso/infra/GCP_VITAGUARD_FRANCA_CHAVES.md`

## Objetivo

Reaplicar no Bot_Pan ideias melhores do SAMU Operacional (data de release, robustez do script de APK). **Nao unificar** codigo, keystore, loader Maps nem package Android. Nominatim/circuit REST so se o panico passar a geocodificar endereco (hoje nao geocodifica).

## Requisitos de negocio (vinculo)

- Custo GCP `vitaguard-franca`: nunca Roads/REST Google em poll, SSE, GET de mapa ou cada GPS.
- Projetos independentes: copiar ideia, duplicar codigo localmente.

## Organograma (resumo)

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| S0 | Registrar proposta e riscos | [x] | 2026-08-26 16:08 | 2026-08-26 16:38 |
| S1 | Portal APK: data DD/MM/AAAA - hh:mm | [x] | 2026-08-26 16:45 | 2026-08-26 16:43 |
| S2 | Script APK WSL (SDK Linux + adb) | [x] | 2026-08-26 16:45 | 2026-08-26 16:43 |
| S3 | Nominatim/circuit (condicional) | [ ] | 2026-09-01 09:00 | 2026-09-12 18:00 |

## Fases e tarefas

### S0 — Proposta e sessao

- [x] **S0** Analise cruzada Bot_Pan x SAMU; principio de independencia; riscos (Roads critico, signing alto).
  Criterio: plano + SESSAO no git; checkout alinhado a origin/main `71ed059`.
  <!-- glpi: plan_start="2026-08-26 16:08" plan_end="2026-08-26 16:38" real_start="2026-08-26 16:08" real_end="2026-08-26 16:38" -->

### S1 — Data da release no portal

- [x] **S1** Funcao local `formatReleaseCreatedAt` (fuso America/Sao_Paulo) no portal e na distribuicao admin.
  Criterio: UI mostra `DD/MM/AAAA - hh:mm`; sem migrate; rebuild so web.
  <!-- glpi: plan_start="2026-08-26 16:45" plan_end="2026-08-26 18:00" real_start="2026-08-26 16:40" real_end="2026-08-26 16:43" -->

  - [x] **S1.P1** Criar `apps/web/src/lib/release-date.ts` e usar em `app-download-page` + `admin-distribution-page`.
    Criterio: substituir `toLocaleString` nesses dois pontos.
    <!-- glpi: plan_start="2026-08-26 16:45" plan_end="2026-08-26 18:00" real_start="2026-08-26 16:40" real_end="2026-08-26 16:43" -->

### S2 — Script de APK

- [x] **S2** `build-mobile-apk.sh`: SDK Linux no WSL, build-tools 35 se 36 for so .exe, bloco `wslpath` + `adb` no stdout.
  Criterio: **nao** copiar `usesCleartextTraffic` (VitaGuard e HTTPS). Manter `APP_VARIANT` e `verify-fcm-setup.sh`.
  <!-- glpi: plan_start="2026-08-26 16:45" plan_end="2026-08-26 18:00" real_start="2026-08-26 16:40" real_end="2026-08-26 16:43" -->

### S3 — Fora do recorte imediato

- [ ] **S3** Nominatim + circuit REST Google so se houver geocode de endereco de panico.
  Criterio: hoje zero geocode no backend; nao implementar sem caso de uso. Nunca no GET `/stations/map`.
  <!-- glpi: plan_start="2026-09-01 09:00" plan_end="2026-09-12 18:00" -->

## Riscos (resumo)

| Risco | Nivel | Contencao |
|-------|-------|-----------|
| Roads/REST em loop | Critico | env OFF; nao geocodificar no GET mapa |
| Cleartext no APK loja | Medio | nao copiar patch SAMU intranet |
| Data UTC vs SP | Baixo | fuso America/Sao_Paulo |

## Nao fazer

Lib npm comum, unificar `google-maps-loader`, mesmo keystore/Play, religar Roads, deploy do stash `backup/local-rewrite-2026-08-26`.
