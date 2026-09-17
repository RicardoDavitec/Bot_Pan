# Guia de skills — pmf-dev-kit

| Skill | Uso |
|-------|-----|
| **sincronize** | Equaliza local e remotos (`origin`; e `github` se existir). Alias: `atualizar` |
| exporte / importe | So push / so pull — se houver dois remotes, ver `REMOTOS_ESPELHO.md` |
| **atualizar-kit** | Novidades do **pmf-dev-kit** → produto (`scripts/atualizar-kit`) |
| backup | Full no drive **F:** (nunca E: / nunca VM067). Slim so se pedido |
| encerrar-sessao | `SESSAO_*` em `docs/05_progresso/geral/` (+ anexo GLPI opcional) |
| oncoto-oncovo | Situação do plano vigente em `planos_ativos/` |
| commit / documentar | gitmoji+timestamp; **gate S/P** se existir `planos_ativos/` |
| **documente-o-plano** | Novo plano em `docs/05_progresso/planos_ativos/` + `anexos/` (encerrados → `legados/`) |
| **deploy-backend** | SSH: `git pull` no clone remoto + compose **lá**. Sem permissão de Docker nesta estação |
| **acompanhar-chamado** | ITILFollowup (anexo PDF se o CLI converter) |
| glpi-followup | Alias **deprecated** → `acompanhar-chamado` |
| glpi-task-upsert | ProjectTask S/P (`--attach` opcional) |
| glpi-project-create | Novo Project |
| glpi-retro-scan | Candidatos a partir do markdown |

CLI: `tools/glpi/bin/*` · Docs: `docs/06_glpi/`  
Sync kit: `./scripts/atualizar-kit --check-only`
