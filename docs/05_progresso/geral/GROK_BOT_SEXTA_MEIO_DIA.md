# Grok Bot — sexta-feira 12:00 (America/Sao_Paulo)

Ritual semanal para atualizar andamento dos planos ativos Bot_Pan e espelhar a **próxima semana** no chamado ITIL **15817** (Botão do Pânico — Implementação).

## Gatilho

- **Quando:** toda sexta-feira às **12:00** (fuso `America/Sao_Paulo`).
- **Onde:** agente Cursor / Automação “Grok Bot” neste repositório (`Bot_Pan`).
- **Prompt canônico:** copiar a seção *Prompt* abaixo.

## Prompt (colar no agente)

```text
Você é o Grok Bot de sexta do Bot_Pan. Agora são ~12:00 America/Sao_Paulo.

1) Ler docs/05_progresso/planos_ativos/README.md e cada plano *.md (exceto anexos/).
2) Inventariar S/P com [ ], [~] ou [t]. Comparar com
   docs/05_progresso/quadros_semanais/cronograma_planos_ativos-05_11_26.md
   (ou o cronograma vigente mais recente).
3) Atualizar o README e o organograma futuro: marcar [x] o que fechou na semana;
   reestimar plan_start/plan_end dos P abertos da PRÓXIMA semana (seg–sex),
   jornada 6 h/dia (qua 6,5 h): seg/ter/qui/sex 07:30–12:30 e 13:00–14:00;
   qua 07:30–13:00 e 15:00–16:00. Sem sáb/dom; pular feriados nacionais BR.
   Intervalos NÃO podem se sobrepor.
4) Regenerar o trecho semanal do cronograma / quadro em
   docs/05_progresso/quadros_semanais/.
5) Espelhar no GLPI produção chamado 15817:
   - dry-run: ./tools/glpi/bin/glpi-ticket-mirror --env=prod --ticket=15817 --plans=docs/05_progresso/planos_ativos
   - apply só com --apply --confirm-prod e somente P da próxima semana
     (--only=CODIGO1,CODIGO2,...) cujos begin/end não colidem com TicketTask já existentes.
   Cada TicketTask equivale a “Criar uma tarefa” + “Planejar esta tarefa”
   (begin, end, actiontime, users_id_tech).
6) Relatar: o que fechou, o que escorregou, SHA local/origin, lista de tarefas
   criadas/puladas no 15817. Não fazer force-push. Não subir Docker.
```

## Procedimento GLPI (15817)

| Passo UI | Equivalente CLI |
|----------|-----------------|
| Abrir chamado **15817** → **Criar uma tarefa** | `POST /TicketTask` via `glpi-ticket-mirror` |
| **Planejar esta tarefa** (início, fim, duração, técnico) | campos `begin`, `end`, `actiontime`, `users_id_tech` |
| Sem concorrência | validar que nenhum par `[begin,end)` cruza outro |

Dry-run obrigatório antes de `--confirm-prod`.

Na estação WSL, se a CA municipal não estiver instalada:

```bash
export GLPI_SSL_INSECURE=1
```

(necessário para `suporte.franca.sp.gov.br` até instalar o certificado raiz.)

### Teste 05/11/2026 (agenda 06/11)

Fonte: `docs/05_progresso/quadros_semanais/grok_bot_teste_06_11_26.json`.

| TicketTask | Código | Janela | Duração |
|------------|--------|--------|---------|
| 2653 | F1.S1.P1 | 06/11 06:30–12:30 | 6 h |
| 2654 | F1.S1.P2 | 06/11 13:00–14:00 | 1 h |

Chamado: **15817** (produção). Intervalos sem overlap.

## Agendamento Cursor

Criar Automação / Loop recorrente:

- **Nome:** `Grok Bot Bot_Pan sexta 12:00`
- **Cron:** `0 12 * * 5` (TZ America/Sao_Paulo)
- **Repo:** `RicardoDavitec/Bot_Pan` · branch `main`
- **Ação:** executar o prompt acima no workspace `/home/wsl/projetos/Bot_Pan`

**Status 06/11/2026:** ritual manual OK (9 TicketTask no 15817). Prefill da Automação Cursor **não** pôde ser aberto neste chat IDE — requer **Agents Window** (`open_automation`). Até salvar a Automação, o gatilho continua manual (colar o Prompt) ou crontab do analista.

Se a plataforma não tiver cron nativo, usar o hook/skill `loop` com intervalo até a próxima sexta 12:00, ou crontab do analista chamando o agente.

### Execucao 06/11/2026 (semana 09–13/11)

| Código | Janela (cronograma) | Resultado mirror |
|--------|---------------------|------------------|
| F2.S43.P5 | 09/11 07:30–14:00 | gravada |
| F2.S54.P1 | 10/11 07:30–11:30 | gravada |
| F2.S122.P2 | 10/11 11:30–11/11 11:30 | gravada |
| F2.S110.P1 | 11/11 11:30–15:30 | gravada |
| F2.S110.P2 | 11/11 15:30–12/11 09:30 | gravada |
| F2.S110.P3 | 12/11 09:30–12:30 | gravada |
| F2.S110.P4 | 12/11 13:00–13/11 08:00 | gravada |
| F4.S1.P1 | 13/11 08:00–12:00 | gravada |
| F4.S1.P2 | 13/11 12:00–16/11 09:00 | gravada |

`gravadas=9 ja_existiam=0 falhas=0`. Teste do dia 06/11 (2653/2654) permanece no chamado.

### Execucao 13/11/2026 (semana 16–20/11)

Fila W46 nao fechou. Reestimado em `cronograma_planos_ativos-13_11_26`. Sex 20/11 e feriado (Consciencia Negra).

| Código | Janela nova | Resultado mirror |
|--------|-------------|------------------|
| F2.S43.P5 | 16/11 07:30–14:00 | nao aplicado (sem token prod nesta estacao) |
| F2.S54.P1 | 17/11 07:30–11:30 | nao aplicado |
| F2.S122.P2 | 17/11 11:30–18/11 11:30 | nao aplicado |
| F2.S110.P1 | 18/11 11:30–15:30 | nao aplicado |
| F2.S110.P2 | 18/11 15:30–19/11 09:30 | nao aplicado |
| F2.S110.P3 | 19/11 09:30–12:30 | nao aplicado |
| F2.S110.P4 | 19/11 13:00–23/11 08:00 | nao aplicado |

Estes sete codigos ja foram gravados em 06/11 com a janela antiga. O mirror nao atualiza TicketTask existente: um apply posterior deve pula-los (`ja_existiam`) e nao criar segunda tarefa. Sem `~/.secrets/glpi.env` nao houve consulta de colisao nem `--apply`.

## Saídas esperadas

1. Diff em planos + cronograma/quadro.
2. Follow-up ou lista no terminal das TicketTask do 15817.
3. Próximo P da linha vigente destacado no README.
