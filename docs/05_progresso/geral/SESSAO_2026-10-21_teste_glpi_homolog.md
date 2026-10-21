# Sessão 2026-10-21 — teste GLPI em homologação

> Chamado ITIL de teste: 11066 em `https://suporte-homolog.franca.sp.gov.br`. Paralelo ao chamado de produção 15817. Não altera produção.
> Projeto/Requisição de teste: 83, nome "GEP - Botão do Pânico", código BP-HML, vínculo Itil_Project 64.

## Sumário executivo

O teste criou no GLPI de homologação o chamado 11066, o projeto 83 e a árvore de fases, sessões e tarefas dos planos ativos. Datas planejadas, duração planejada e duração efetiva foram preenchidas a partir dos planos e do git. A configuração local voltou ao override anterior (projeto 12, chamado 5621). Nada desta tarde foi commitado.

## Commits da sessão

Nenhum commit novo depois do encerramento da manhã (`d86d6fc`). O trabalho do teste está no working tree do Bot_Pan e do template `toolkit-agentes-skills` (branch `fix/convencao-codigos-relativos`).

## O que ficou no homolog

- Fases (subprojetos): F1=84, F2=85, F3=86, F4=87, F5=88.
- 41 sessões e 142 tarefas. F2 concentra a implementação; F4, a demonstração. F1, F3 e F5 ficaram sem sessão, com janela planejada estipulada e duração efetiva 0.
- Grupo Desenvolvimento (3) e o usuário 821 entram no time dos projetos 83 a 88. Sem o time, a aba Tarefas vinha vazia.
- Tarefas de sonda 1631 e 1632 ficaram com exclusão lógica. A API recusou o purge.
- Realizado: datas do comentário do plano ou do `git log`. Commit sem intervalo: duração efetiva 0 e janela planejada de 2 h a partir desse instante. Planejado sem data no plano: blocos de 2 h a partir de 22/10/2026 e duração efetiva 0.
- Projeto e fase não têm coluna de duração nesta instância. As datas estão nos campos. As duas durações estão na última linha do conteúdo.

## Problemas

- O retro-scan de 09:51 ainda emite a árvore antiga. Não foi aplicado. O filtro paliativo de 10:03 é que alimentou o homolog.
- O projeto-fase não persiste `planned_duration` nem `effective_duration`.
- O wrapper `scripts/atualizar-kit --yes` repassa `--profile` e o `upgrade-into.sh` recusa. O upgrade do kit foi feito chamando `upgrade-into.sh` direto.

## Decisões

- Ambiente só de homologação. Produção (chamado 15817, projeto 12) não foi alterada.
- Nome do projeto raiz com o prefixo `GEP - `. Fase, sessão e tarefa sem esse prefixo.
- Ao sair do teste, `.glpi/project.yaml` volta a apontar o override comentado de manhã: projeto 12 e chamado 5621. O bloco do teste (83 / 11066) fica comentado para reativar se o ensaio continuar.
- A correção do gerador nasce no template, não numa cópia só do Bot_Pan.

## Pendências abertas neste teste

- PEND-20261021-001: retro-scan ainda não emite chamado, projeto, fase, sessão e tarefa no modelo novo.
- PEND-20261021-002: o molde completo do nome do projeto raiz ainda não é aplicado. O prefixo `GEP - ` já é.
- PEND-20261021-003: o gerador ainda não garante as duas datas a partir do git em todo nó. O `retro_apply` já envia as duas durações.

As três estão também no checklist do template.

## Próximas ações

1. Commitar o teste no Bot_Pan e, à parte, no template, se for pedido. O `README.md` de manuais do template já estava sujo antes desta sessão e não entra nesse commit.
2. Corrigir PEND-20261021-001 e PEND-20261021-003 no template.
3. Na linha vigente, o próximo item segue a auditoria corretiva, S2.P8.
