# Retro-scans do Bot_Pan

Saída local do `glpi-retro-scan` e dos registros do ensaio de 21/10/2026. O kit fonte guarda só o aviso de não versionar dump. Esta pasta é do produto.

Modelo vigente, o mesmo do guia e do preset `api-vscode-glpi`:

- C (chamado) e R (projeto raiz) aparecem uma vez, por id. O vínculo é `Itil_Project`.
- F1–F5 são subprojetos. Sessão (S) e tarefa (P) são `ProjectTask`.
- Tarefa em andamento ou futura espelha no chamado como `TicketTask`. Concluída fica no projeto.

## O que está no GLPI de homologação

Ambiente `suporte-homolog`. Chamado 11066. Projeto 83 (`GEP - Botão do Pânico`, código BP-HML, vínculo 64).

| Papel | Arquivo |
|-------|---------|
| Árvore F/S/P que foi gravada | [`2026-10-21_1003_botpan_paliativo_fsp.md`](2026-10-21_1003_botpan_paliativo_fsp.md) |
| Ids no GLPI (5 fases, 41 sessões, 142 tarefas) | [`2026-10-21_1014_homolog_arvore_ids.json`](2026-10-21_1014_homolog_arvore_ids.json) |
| Datas e durações gravadas | [`2026-10-21_1119_homolog_temporal.json`](2026-10-21_1119_homolog_temporal.json) |
| 47 `TicketTask` do chamado 11066 | [`2026-10-21_1157_homolog_tickettask.json`](2026-10-21_1157_homolog_tickettask.json) |

Fases: F1=84, F2=85, F3=86, F4=87, F5=88. Sessões em F2 (35) e F4 (6). F1, F3 e F5 existem e ficaram sem sessão. Produção (chamado 15817, projeto 12) não entrou nesse ensaio.

Não reaplicar esses quatro arquivos por cima do projeto 83.

## Não usar como fonte

Estes arquivos descrevem outro modelo ou outro alvo. Não entram no `glpi-retro-apply`.

| Arquivo | Por que ficou de fora |
|---------|------------------------|
| `2026-07-22_1510_botpan.*` | Varredura de julho. S como tarefa pai e P como filho, no projeto 12. |
| `2026-07-23_0727_botpan_pack.*` | Pacotes de ~2 h do mesmo modelo antigo. |
| `2026-10-21_0951_botpan_pack.*` | Dry-run das 09:51. Ainda declara S = fase e P = pacote. Não foi aplicado. |
| `2026-10-21_1301_botpan.*` | Dry-run das 13:01 contra o projeto 12 e o chamado 5621. Mistura códigos antigos. |
| `2026-10-21_1302_botpan.*` | Dry-run das 13:02, mesmo alvo 12/5621. Só as cinco fases, sem sessão. |

PEND-20261021-001 foi fechada em 21/10/2026. A fonte do gerador segue o template `toolkit-agentes-skills`.
