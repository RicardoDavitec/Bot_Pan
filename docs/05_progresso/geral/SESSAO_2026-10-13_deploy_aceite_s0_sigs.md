# Sessao 2026-10-13 (tarde) — deploy e aceite da S0, busca SIGS

Plano vigente: [Auditoria Corretiva](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) (S0–S5).
Sessao anterior do dia: [SESSAO_2026-10-13_linha_producao_auditoria_glpi.md](SESSAO_2026-10-13_linha_producao_auditoria_glpi.md).

## Sumario

- Repositorio VM067 sincronizado com `origin/main` (26 commits puxados). Alteracoes locais de `apps/mobile/android` (prebuild que trocava o pacote para `com.vitaguard`, `versionCode 1` e apagava modulos nativos) descartadas por decisao do PO.
- Deploy da S0 (`scripts/deploy-s0-auditoria.sh`) falhou no jest e2e: import circular `AuthModule -> ContactsModule -> SamuModule -> AuthModule` criado pela S0.P5. Corrigido com `forwardRef` no `SamuModule`. Reexecucao: jest 39/39 (174 testes), health OK (`samuIntegration=on`, `osrm=up`), aceite SQL da S0.P3 6/6.
- Aceite no APK: busca por similaridade (S0.P3) **aprovada**; busca no SIGS (S0.P5) **reprovada**.
- Diagnostico S0.P5: checkbox e M2M OK; as buscas do teste nunca passaram pelo fallback (backend antigo ou base local com resultado); "Hugo Cesar Junqueira" nao existe no SIGS. Defeito real: `op=contains` sem acerto leva 2,2–2,7 s e estoura o timeout de 2500 ms no caso do fallback; `op=starts` responde em ~0,2 s.
- Correcao S0.P5: `starts` primeiro, `contains` so com orcamento restante (>= 800 ms), timeout do `contains` nao conta no breaker. Jest `src/contacts` 43/43, tsc limpo. Sem deploy: aceite adiado para o fechamento da S1 em **PEND-20261013-001**.
- Mapeamento da S1: backend em todas as 7 tarefas, Docker/infra em P1/P3/P5, web em P1/P2, APK so em P2 (tocar audio com token). Decisao: implementar a S1 nesta estacao (VM067); APK unico no WSL no fechamento da S1.

## Commits (tarde)

| Commit | Mensagem |
|--------|----------|
| `36d2474` | fix(backend): forwardRef no SamuModule para ciclo auth-contacts-samu (S0.P5) |
| `8f0259d` | docs(05_progresso): aceite S0 - P3 aprovado, P5 SIGS pendente |
| `7cca38b` | docs(05_progresso): diagnostico S0.P5 timeout busca SIGS |
| `801e342` | fix(backend): busca SIGS com starts antes de contains no orcamento de 2500ms (S0.P5) |

Registro tecnico: [TENTATIVA_2026-10-13_E2E_SAMUMODULE_IMPORT_CIRCULAR_S0.md](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-10-13_E2E_SAMUMODULE_IMPORT_CIRCULAR_S0.md).

## Problemas e decisoes

- Prisma client local defasado apos o pull: `npx prisma generate` antes de `tsc`/jest locais.
- Achado fora do escopo da S0: `GET /stations/me` -> 500 (`Unknown field active` no select de `User`). Ainda sem pendencia registrada.
- `.env.example` local com `SEED_DEFAULT_PASSWORD=trocar123` segue fora de commit.

## Estado do plano

- S0 `[~]`: P1–P4 `[x]`; P5 `[~]` (correcao commitada, aceite em PEND-20261013-001).
- S1–S5 `[ ]`.

## Proximas acoes (manha de 14/10)

1. **S1.P1** Nunca recusar por relogio: migration `capturedAtDeviceRaw`/`clockSkewS`, `clock-skew.util.ts`, remover as duas guardas em `panic-events.service.ts`, sinalizar no painel.
2. Seguir S1.P2–P7 com commit por P; na S1.P2 incluir audio autenticado no APK (`received/[id].tsx`, `history/[id].tsx`) e no web (`events-live-sidebar.tsx`).
3. Fechamento da S1: deploy no servidor + APK no WSL cobrindo S1 e PEND-20261013-001.
