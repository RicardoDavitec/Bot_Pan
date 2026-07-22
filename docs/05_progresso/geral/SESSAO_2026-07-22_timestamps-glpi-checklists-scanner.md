# Sessão 2026-07-22 — Timestamps GLPI em checklists + scanner

## Sumário executivo

1. Inserção de timestamps GLPI (`plan_start`, `plan_end`, `real_start`, `real_end`, `temporal_source`) nos checklists/todolists de `docs/05-gestao-projeto` (23 arquivos / 316 itens; 0 null).
2. Parser do comentário HTML `<!-- glpi: ... -->` implementado no **pmf-dev-kit** e sincronizado no scanner do **Bot_Pan**.
3. `glpi-retro-scan --workspace=.glpi/workspace.mono.yaml` executado (DRY-RUN local); artefatos em `docs/06_glpi/retro-scans/`.
4. Exportação Git: commit `6818f55` + push em `main`.
5. No terminal: apply em massa de ProjectTasks no **GLPI homolog** (project_id 12) a partir do retro-apply.

## Commits da sessão

| Hash | Mensagem |
|------|----------|
| `6818f55` | ✨ feat(infra): timestamps GLPI checklists, scanner e skills sync_22-07-26_16-51 |

## Problemas

- `.glpi/project.yaml` ainda sem `ticket_id` institucional do Bot_Pan → `ITILFollowup` no Ticket bloqueado até informar o ID.
- Parte dos candidatos do retro-scan (tabelas/planos sem comentário glpi) permanece com datas inferidas (blame/chain) ou null; checklists com `<!-- glpi: -->` saem preenchidos.
- State homolog local (`.glpi/state-project-12.homolog.json`) permanece fora do git (gitignore).

## Decisões

- Formato canônico de meta temporal em checkbox: linha seguinte com `<!-- glpi: plan_start="..." plan_end="..." real_start="..." real_end="..." temporal_source="..." -->`.
- Scanner oficial evolui no **pmf-dev-kit**; Bot_Pan recebe cópia alinhada.
- Escrita GLPI de tarefas nesta linha de trabalho: ambiente **homolog** (`--env=homolog`), não produção.
- Anexo de evidência de sessão: Document no **Project#12** enquanto não houver Ticket configurado.

## Próximas ações

1. Preencher `ticket_id` em `.glpi/project.yaml` (chamado institucional Bot_Pan) e reenviar follow-up + anexo no Ticket.
2. Revisar candidatos do último `*_botpan*.json` e, se ok, dry-run/`--apply` seletivo do que ainda faltar em homolog.
3. (Opcional) Replicar parser/docs atualizados no fluxo `upgrade-into` a partir do kit.
4. Fechar documentação final (checklist Semana 6), se for o próximo marco de produto.

---

*Encerrada em 22/07/2026 — evidência Git `6818f55` + este arquivo.*
