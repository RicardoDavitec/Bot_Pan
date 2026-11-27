# Cronograma de execucao — planos ativos Bot_Pan

> Reestimado em 27/11/2026 (Grok Bot, sexta 12:00). **Inicio: segunda 30/11/2026.** Capacidade: **6 h/dia** (qua **6,5 h**).
> Jornada: seg/ter/qui/sex **07:30–12:30** e **13:00–14:00**; qua **07:30–13:00** e **15:00–16:00**.
> Semanas **segunda a sexta**. Exclui sab/dom e feriados nacionais (**25/12**, **01/01**). Nesta janela nenhum feriado cai em dia util.
> Intervalos **nao se sobrepoem**. Prioridade da fila: L1 **F1.S1.P10** → L12 F3.S30–F4.S54 → L6 OEM. L8 executa dentro de **F4.S51** (sem segunda hora). L9 F2.S110 segue adiado.
> Historico: [`cronograma_planos_ativos-05_11_26.md`](cronograma_planos_ativos-05_11_26.md).

- **Inicio:** 30/11/2026 07:30 (segunda)
- **Fim estimado:** 18/12/2026 12:30
- **Tarefas alocadas:** 24
- **Horas totais:** 90.5 h

## 0. Semana 23–27/11 (W48) — o que o cronograma de 05/11 pedia

Fechado em 26/11 (ja `[x]` no plano; este bot nao reabre): **F1.S1.P1, P2, P3, P4, P5, P6, P7, P8, P9, P11, P12, P13, P14, P16, P17, P18**.

Escorregou: **F1.S1.P10** (o de 05/11 terminava 27/11 08:30; continua `[ ]`). **F2.S65.P1/P2** (Linha 5) nao voltam: a linha foi arquivada em 18/11 e o UAT de perfis esta em **F4.S52**.

Fora desta fila: **F2.S110** (PEND-20261118-003), **F4.S1** (absorvida por F4.S50), **F2.S122.P2** `[~]` desde 19/10 (reagenda para 14/12, depois do aceite L12).

## 1. Inventario — tarefas abertas alocadas

### Linha 1 — `F1.S1`

- `F1.S1.P10` (A FAZER) — Aceite homologacao manuais · **2.0 h** · 30/11 07:30 → 30/11 09:30
### Linha 12 — `F3.S30`

- `F3.S30.P1` (A FAZER) — Roteiro smoke N1/N2 · **4.0 h** · 30/11 09:30 → 30/11 14:00
- `F3.S30.P2` (A FAZER) — Dry-run N1/N2 · **6.0 h** · 01/12 07:30 → 01/12 14:00
### Linha 12 — `F4.S50`

- `F4.S50.P1` (A FAZER) — Checklist triplo PWA · **4.0 h** · 02/12 07:30 → 02/12 11:30
- `F4.S50.P2` (A FAZER) — Manuais PWA + go/no-go · **3.0 h** · 02/12 11:30 → 03/12 08:00
### Linha 12 — `F4.S51`

- `F4.S51.P1` (A FAZER) — Roteiro 11 itens · **6.0 h** · 03/12 08:00 → 04/12 08:00
- `F4.S51.P2` (A FAZER) — Registrar resultado · **2.0 h** · 04/12 08:00 → 04/12 10:00
### Linha 12 — `F4.S52`

- `F4.S52.P1` (A FAZER) — Multiperfil + CRU · **6.0 h** · 04/12 10:00 → 07/12 10:00
- `F4.S52.P2` (A FAZER) — Multiator (se SAMU on) · **6.0 h** · 07/12 10:00 → 08/12 10:00
### Linha 12 — `F4.S53`

- `F4.S53.P1` (A FAZER) — Mural SAMU · **4.0 h** · 08/12 10:00 → 09/12 08:00
- `F4.S53.P2` (A FAZER) — SMS + OEM refs · **3.0 h** · 09/12 08:00 → 09/12 11:00
### Linha 12 — `F4.S54`

- `F4.S54.P1` (A FAZER) — Checklist TG · **3.0 h** · 09/12 11:00 → 09/12 16:00
- `F4.S54.P2` (A FAZER) — Go/no-go + arquivo L8/L9 · **3.0 h** · 10/12 07:30 → 10/12 10:30
### Linha 6 — `F2.S121`

- `F2.S121.P1` (A FAZER) — device-info + deps · **3.0 h** · 10/12 10:30 → 10/12 14:00
- `F2.S121.P2` (A FAZER) — Log local eventos · **3.0 h** · 11/12 07:30 → 11/12 10:30
- `F2.S121.P3` (A FAZER) — ExitInfo + Diagnostico · **3.5 h** · 11/12 10:30 → 14/12 08:00
- `F2.S121.P4` (A FAZER) — Fabricante no token push · **2.0 h** · 14/12 08:00 → 14/12 10:00
### Linha 6 — `F2.S122`

- `F2.S122.P1` (A FAZER) — Perfis OEM embutidos · **3.0 h** · 14/12 10:00 → 14/12 13:30
- `F2.S122.P2` (ANDAMENTO) — Modulo nativo OemSettings · **6.0 h** · 14/12 13:30 → 15/12 13:30
- `F2.S122.P3` (A FAZER) — Maquina protection-state · **4.0 h** · 15/12 13:30 → 16/12 11:00
- `F2.S122.P5` (A FAZER) — UI multi-OEM apos state · **3.0 h** · 16/12 11:00 → 16/12 16:00
### Linha 6 — `F2.S123`

- `F2.S123.P1` (A FAZER) — Plugin FSI fail-loud · **4.0 h** · 17/12 07:30 → 17/12 11:30
- `F2.S123.P2` (A FAZER) — FGS / BG location / BOOT · **4.0 h** · 17/12 11:30 → 18/12 09:30
- `F2.S123.P3` (A FAZER) — Heartbeat cobertura · **3.0 h** · 18/12 09:30 → 18/12 12:30

## 2. Fora da grade de horas

- **L8 F4.S20–S22:** checkbox aberto, sem janela futura. Roteiro de plateia = **F4.S51** (03/12 08:00–04/12 10:00).
- **L9 F2.S110.P1–P4:** adiado (PEND-20261118-003).
- **L9 F4.S1.P1–P2:** absorvida por **F4.S50**.

## 3. Cronograma por semana (segunda a sexta)

### Semana 2026-W49 (30/11–04/12/2026)

| Dia | Plano | Sessao | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P10` Aceite homologacao manuais | 07:30–09:30 | 2.0 |
| Seg 30/11 | Linha 12 | `F3.S30` | `F3.S30.P1` Roteiro smoke N1/N2 | 09:30–12:30 | 3.0 |
| Seg 30/11 | Linha 12 | `F3.S30` | `F3.S30.P1` Roteiro smoke N1/N2 | 13:00–14:00 | 1.0 |
| Ter 01/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 07:30–12:30 | 5.0 |
| Ter 01/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 13:00–14:00 | 1.0 |
| Qua 02/12 | Linha 12 | `F4.S50` | `F4.S50.P1` Checklist triplo PWA | 07:30–11:30 | 4.0 |
| Qua 02/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA + go/no-go | 11:30–13:00 | 1.5 |
| Qua 02/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA + go/no-go | 15:00–16:00 | 1.0 |
| Qui 03/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA + go/no-go | 07:30–08:00 | 0.5 |
| Qui 03/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 08:00–12:30 | 4.5 |
| Qui 03/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 13:00–14:00 | 1.0 |
| Sex 04/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 07:30–08:00 | 0.5 |
| Sex 04/12 | Linha 12 | `F4.S51` | `F4.S51.P2` Registrar resultado | 08:00–10:00 | 2.0 |
| Sex 04/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 10:00–12:30 | 2.5 |
| Sex 04/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 13:00–14:00 | 1.0 |

### Semana 2026-W50 (07/12–11/12/2026)

| Dia | Plano | Sessao | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 07/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 07:30–10:00 | 2.5 |
| Seg 07/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 10:00–12:30 | 2.5 |
| Seg 07/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 13:00–14:00 | 1.0 |
| Ter 08/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 07:30–10:00 | 2.5 |
| Ter 08/12 | Linha 12 | `F4.S53` | `F4.S53.P1` Mural SAMU | 10:00–12:30 | 2.5 |
| Ter 08/12 | Linha 12 | `F4.S53` | `F4.S53.P1` Mural SAMU | 13:00–14:00 | 1.0 |
| Qua 09/12 | Linha 12 | `F4.S53` | `F4.S53.P1` Mural SAMU | 07:30–08:00 | 0.5 |
| Qua 09/12 | Linha 12 | `F4.S53` | `F4.S53.P2` SMS + OEM refs | 08:00–11:00 | 3.0 |
| Qua 09/12 | Linha 12 | `F4.S54` | `F4.S54.P1` Checklist TG | 11:00–13:00 | 2.0 |
| Qua 09/12 | Linha 12 | `F4.S54` | `F4.S54.P1` Checklist TG | 15:00–16:00 | 1.0 |
| Qui 10/12 | Linha 12 | `F4.S54` | `F4.S54.P2` Go/no-go + arquivo L8/L9 | 07:30–10:30 | 3.0 |
| Qui 10/12 | Linha 6 | `F2.S121` | `F2.S121.P1` device-info + deps | 10:30–12:30 | 2.0 |
| Qui 10/12 | Linha 6 | `F2.S121` | `F2.S121.P1` device-info + deps | 13:00–14:00 | 1.0 |
| Sex 11/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 07:30–10:30 | 3.0 |
| Sex 11/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo + Diagnostico | 10:30–12:30 | 2.0 |
| Sex 11/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo + Diagnostico | 13:00–14:00 | 1.0 |

### Semana 2026-W51 (14/12–18/12/2026)

| Dia | Plano | Sessao | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 14/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo + Diagnostico | 07:30–08:00 | 0.5 |
| Seg 14/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token push | 08:00–10:00 | 2.0 |
| Seg 14/12 | Linha 6 | `F2.S122` | `F2.S122.P1` Perfis OEM embutidos | 10:00–12:30 | 2.5 |
| Seg 14/12 | Linha 6 | `F2.S122` | `F2.S122.P1` Perfis OEM embutidos | 13:00–13:30 | 0.5 |
| Seg 14/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 13:30–14:00 | 0.5 |
| Ter 15/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 07:30–12:30 | 5.0 |
| Ter 15/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 13:00–13:30 | 0.5 |
| Ter 15/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 13:30–14:00 | 0.5 |
| Qua 16/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 07:30–11:00 | 3.5 |
| Qua 16/12 | Linha 6 | `F2.S122` | `F2.S122.P5` UI multi-OEM apos state | 11:00–13:00 | 2.0 |
| Qua 16/12 | Linha 6 | `F2.S122` | `F2.S122.P5` UI multi-OEM apos state | 15:00–16:00 | 1.0 |
| Qui 17/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 07:30–11:30 | 4.0 |
| Qui 17/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 11:30–12:30 | 1.0 |
| Qui 17/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 13:00–14:00 | 1.0 |
| Sex 18/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 07:30–09:30 | 2.0 |
| Sex 18/12 | Linha 6 | `F2.S123` | `F2.S123.P3` Heartbeat cobertura | 09:30–12:30 | 3.0 |

## 4. Proxima semana no chamado 15817

P cujo `plan_start` cai em 30/11–04/12 (apply so destes, se nao colidirem com TicketTask ja gravada):

| Codigo | begin | end |
|--------|-------|-----|
| `F1.S1.P10` | 2026-11-30 07:30 | 2026-11-30 09:30 |
| `F3.S30.P1` | 2026-11-30 09:30 | 2026-11-30 14:00 |
| `F3.S30.P2` | 2026-12-01 07:30 | 2026-12-01 14:00 |
| `F4.S50.P1` | 2026-12-02 07:30 | 2026-12-02 11:30 |
| `F4.S50.P2` | 2026-12-02 11:30 | 2026-12-03 08:00 |
| `F4.S51.P1` | 2026-12-03 08:00 | 2026-12-04 08:00 |
| `F4.S51.P2` | 2026-12-04 08:00 | 2026-12-04 10:00 |
| `F4.S52.P1` | 2026-12-04 10:00 | 2026-12-07 10:00 |

**F4.S52.P1** comeca na sexta 04/12 10:00 e termina na segunda 07/12 10:00 (o fim de semana fica dentro do intervalo, sem outra tarefa).

## 5. Grok Bot — sexta ao meio-dia

Ritual: `docs/05_progresso/geral/GROK_BOT_SEXTA_MEIO_DIA.md`.
Espelho: `./tools/glpi/bin/glpi-ticket-mirror --env=prod --ticket=15817 --plans=docs/05_progresso/planos_ativos`.
