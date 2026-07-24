# Sessão 2026-07-23 — Retro-scan pack (S → P ~2h → átomos) e apply homolog

**Encerrada em:** 23/07/2026 ~15:00 (America/Sao_Paulo)

## Sumário executivo

- Implementado empacotamento **3 níveis** no `retro-scan`: Fase (S) → Pacote (P ~2h) → átomos só no `content`.
- Código espelhado **pmf-dev-kit** ↔ **Bot_Pan** (`retro_scan.py`, CLI `--pack`, docs/skills).
- Artefato de validação: `docs/06_glpi/retro-scans/2026-07-23_0727_botpan_pack.*` (original `2026-07-22_1510` preservado como `.jsoldn`).
- Apply em **suporte-homolog** (Project 12): ~497 ok / 53 fail (`ERROR_GLPI_UPDATE`, conflito de agenda); retry seletivo dos codes ausentes sem datas.

## Commits da sessão

| Escopo | Situação |
|--------|----------|
| `pmf-dev-kit` | Pack já commitado no kit (remoto limpo na sessão) |
| `Bot_Pan` | Pendente neste encerramento (pack + docs + SESSAO) |

Commit local do dia (antes deste encerramento):

| Hash | Mensagem |
|------|----------|
| `5b5f32f` | refactor(docs): reorganizar estrutura documental e progresso |

## Problemas

- GLPI homolog rejeita parte dos upserts com `plan_*` quando o responsável está “ocupado no período” → `ERROR_GLPI_UPDATE` (jq no CLI trata como falha).
- State homolog já tinha ~1185 tarefas do scan atômico antigo; o pack adiciona hierarquia paralela (`M.*` + `*.PKG*`).
- `retro-apply` não aceita `--env` após o subcomando; flag global: `./tools/glpi/glpi --env=homolog retro-apply …`.
- CLI sem `task delete`; limpeza só via UI/API.

## Decisões

- Hierarquia canônica: **S / P / átomo** (`docs/06_glpi/HIERARQUIA_S_P_GLPI.md`).
- Alvo de pacote: **120 min**; gap 45 min; agrupamento por módulo + pai + dia.
- Códigos multi-átomo: `{pai}.PKG{n}` (evita colidir com `S.Pn` do plano).
- Fases de módulo geradas no pack: `M.BACKEND`, `M.WEB`, `M.MOBILE`, `M.INFRA`, `M.POSTGRESQL`, `M.DOCS`, `M.GERAL`.

## Próximas ações

1. Avaliar retry automático sem datas após `ERROR_GLPI_UPDATE` (kit + Bot_Pan).
2. Decidir limpeza do Project 12 homolog (átomos antigos vs só pack).
3. (Opcional) anexar esta `SESSAO_*` ao Ticket GLPI e follow-up.
4. Push deste encerramento no `Bot_Pan` `main`.

## Referências rápidas

- Pack: `docs/06_glpi/retro-scans/2026-07-23_0727_botpan_pack.md`
- Comando: `./tools/glpi/glpi retro-scan --pack --pack-target-min=120`
- Apply: `./tools/glpi/glpi --env=homolog retro-apply --from=…_pack.json --continue-on-error --apply`

---

*Registro formal da sessão de 23/07/2026 — Bot_Pan / integração GLPI*
