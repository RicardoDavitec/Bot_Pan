# Cronograma de execução — planos ativos Bot_Pan

> Reestimado em 04/12/2026 (sexta, 12:00 America/Sao_Paulo). **Início: segunda 07/12/2026.**
> Capacidade: **6 h/dia** (qua **6,5 h**). Jornada: seg/ter/qui/sex **07:30–12:30** e **13:00–14:00**; qua **07:30–13:00** e **15:00–16:00**.
> Sem sábado, domingo nem feriado nacional (**25/12** e **01/01**). Intervalos dos P abertos **não se sobrepõem** (`[início, fim)`).
> Cada P cabe num envelope de no máximo 8 h, para a duração no GLPI não cair no padrão de 2 h. Se o resto do dia não comporta a tarefa inteira, o oco fica como folga.
> Fila do README: **F1.S1.P10** → L12 **F3.S30–F4.S54** → OEM L6. L8 não tem janela própria (o roteiro é **F4.S51**). F2.S110 e F4.S1 da L9 ficam fora (PEND-20261118-003 e absorção).
> Horas: P10 **2 h** e OEM como no cronograma de 05/11; F4.S50 = ex-F4.S1 (4 h + 3 h); F4.S52 = ex-UAT (6 h + 6 h); F4.S51.P2 = 2 h. Smoke, roteiro de 11 itens e gates não tinham hora no plano: 4 h, 6 h, 6 h, 4 h, 3 h, 3 h e 2 h.
> O cronograma de 05/11 permanece como histórico.

- **Início:** 07/12/2026 07:30 (segunda)
- **Fim estimado:** 05/01/2027 10:30
- **Tarefas alocadas:** 24
- **Horas de trabalho:** 89,5 h
- **Próximo P:** `F1.S1.P10` em 07/12 07:30–09:30

## 1. O que a semana 30/11–04/12 fez

| Resultado | Item |
|-----------|------|
| Fechou | Linha 13 inteira, já `[x]` e em `legados/` (APK 2.32 em 03/12). Hotfix do SMS com App Link (04/12, APK/AAB 2.33) não fecha P. |
| Continua aberto | **F1.S1.P10** `[ ]`. **F2.S122.P2** `[~]`. Nenhum `[t]`. |
| Escorregou da W49 (cronograma 05/11) | F2.S121.P1–P4, F2.S122.P1 e o início de F2.S122.P3. A Linha 5 dessa semana já estava arquivada. |
| Escorregou do organograma L12 | F3.S30 (28/11–01/12), F4.S50 (02–03/12) e F4.S51 (04/12). |

## 2. Inventário — P abertos

### Linha 1 — Auditoria

- **F1.S1** [ANDAMENTO]
  - `F1.S1.P10` (A FAZER) — Aceite de homologação dos manuais · **2,0 h** · 07/12 07:30 → 07/12 09:30

### Linha 12 — Teste geral

- **F3.S30** [A FAZER]
  - `F3.S30.P1` (A FAZER) — Roteiro smoke N1/N2 · **4,0 h** · 07/12 09:30 → 07/12 14:00
  - `F3.S30.P2` (A FAZER) — Dry-run N1/N2 · **6,0 h** · 08/12 07:30 → 08/12 14:00
- **F4.S50** [A FAZER]
  - `F4.S50.P1` (A FAZER) — Checklist triplo PWA · **4,0 h** · 09/12 07:30 → 09/12 11:30
  - `F4.S50.P2` (A FAZER) — Manuais PWA e go/no-go parcial · **3,0 h** · 10/12 07:30 → 10/12 10:30
- **F4.S51** [A FAZER]
  - `F4.S51.P1` (A FAZER) — Roteiro de 11 itens · **6,0 h** · 11/12 07:30 → 11/12 14:00
  - `F4.S51.P2` (A FAZER) — Registrar resultado · **2,0 h** · 14/12 07:30 → 14/12 09:30
- **F4.S52** [A FAZER]
  - `F4.S52.P1` (A FAZER) — Multiperfil e CRU · **6,0 h** · 15/12 07:30 → 15/12 14:00
  - `F4.S52.P2` (A FAZER) — Multiator, se o SAMU estiver ligado · **6,0 h** · 16/12 07:30 → 16/12 15:30
- **F4.S53** [A FAZER]
  - `F4.S53.P1` (A FAZER) — Mural SAMU, gate N4 · **4,0 h** · 17/12 07:30 → 17/12 11:30
  - `F4.S53.P2` (A FAZER) — SMS e OEM, só referência · **3,0 h** · 18/12 07:30 → 18/12 10:30
- **F4.S54** [A FAZER]
  - `F4.S54.P1` (A FAZER) — Checklist TG consolidado · **3,0 h** · 18/12 10:30 → 18/12 14:00
  - `F4.S54.P2` (A FAZER) — Go/no-go e arquivo L8/L9 · **2,0 h** · 21/12 07:30 → 21/12 09:30

### Linha 6 — OEM

- **F2.S121** [A FAZER]
  - `F2.S121.P1` (A FAZER) — device-info e dependências · **3,0 h** · 21/12 09:30 → 21/12 12:30
  - `F2.S121.P2` (A FAZER) — Log local de eventos · **3,0 h** · 22/12 07:30 → 22/12 10:30
  - `F2.S121.P3` (A FAZER) — ExitInfo e Diagnóstico · **3,5 h** · 23/12 07:30 → 23/12 11:00
  - `F2.S121.P4` (A FAZER) — Fabricante no token de push · **2,0 h** · 23/12 11:00 → 23/12 13:00
- **F2.S122** [A FAZER]
  - `F2.S122.P1` (A FAZER) — Perfis OEM embutidos · **3,0 h** · 24/12 07:30 → 24/12 10:30
  - `F2.S122.P2` (ANDAMENTO) — Módulo nativo OemSettings · **6,0 h** · 28/12 07:30 → 28/12 14:00
  - `F2.S122.P3` (A FAZER) — Máquina protection-state · **4,0 h** · 29/12 07:30 → 29/12 11:30
  - `F2.S122.P5` (A FAZER) — UI multi-OEM · **3,0 h** · 30/12 07:30 → 30/12 10:30
- **F2.S123** [A FAZER]
  - `F2.S123.P1` (A FAZER) — Plugin FSI fail-loud · **4,0 h** · 31/12 07:30 → 31/12 11:30
  - `F2.S123.P2` (A FAZER) — FGS, localização em segundo plano e BOOT · **4,0 h** · 04/01 07:30 → 04/01 11:30
  - `F2.S123.P3` (A FAZER) — Heartbeat de cobertura · **3,0 h** · 05/01 07:30 → 05/01 10:30

### Fora da grade

- **L8** F4.S20–F4.S22: abertos, cobertos por F4.S51. Sem `plan_start`.
- **L9** F2.S110: adiado (PEND-20261118-003). F4.S1: absorvida por F4.S50.
- P já `[x]` da F1.S1 conservam a janela antiga. Não ocupam esta grade.

## 3. Cronograma por semana

### Semana 2026-W50 (07/12–11/12/2026) — próxima

Capacidade 30,5 h. Alocado 25,0 h. Folga 5,5 h.

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 07/12 | Linha 1 | `F1.S1` | `F1.S1.P10` Aceite de homologação dos manuais | 07:30–09:30 | 2,0 |
| Seg 07/12 | Linha 12 | `F3.S30` | `F3.S30.P1` Roteiro smoke N1/N2 | 09:30–12:30 | 3,0 |
| Seg 07/12 | Linha 12 | `F3.S30` | `F3.S30.P1` Roteiro smoke N1/N2 | 13:00–14:00 | 1,0 |
| Ter 08/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 07:30–12:30 | 5,0 |
| Ter 08/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 13:00–14:00 | 1,0 |
| Qua 09/12 | Linha 12 | `F4.S50` | `F4.S50.P1` Checklist triplo PWA | 07:30–11:30 | 4,0 |
| Qua 09/12 | — | — | Folga: F4.S50.P2 (3 h) não cabe no resto | 11:30–13:00 | 1,5 |
| Qua 09/12 | — | — | Folga | 15:00–16:00 | 1,0 |
| Qui 10/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA e go/no-go parcial | 07:30–10:30 | 3,0 |
| Qui 10/12 | — | — | Folga: F4.S51.P1 (6 h) não cabe no resto | 10:30–12:30 | 2,0 |
| Qui 10/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Sex 11/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro de 11 itens | 07:30–12:30 | 5,0 |
| Sex 11/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro de 11 itens | 13:00–14:00 | 1,0 |

Espelho do chamado 15817, só estes P: `F1.S1.P10`, `F3.S30.P1`, `F3.S30.P2`, `F4.S50.P1`, `F4.S50.P2`, `F4.S51.P1`.

### Semana 2026-W51 (14/12–18/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 14/12 | Linha 12 | `F4.S51` | `F4.S51.P2` Registrar resultado | 07:30–09:30 | 2,0 |
| Seg 14/12 | — | — | Folga: F4.S52.P1 (6 h) não cabe no resto | 09:30–12:30 | 3,0 |
| Seg 14/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Ter 15/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil e CRU | 07:30–12:30 | 5,0 |
| Ter 15/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil e CRU | 13:00–14:00 | 1,0 |
| Qua 16/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator, se o SAMU estiver ligado | 07:30–13:00 | 5,5 |
| Qua 16/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator, se o SAMU estiver ligado | 15:00–15:30 | 0,5 |
| Qua 16/12 | — | — | Folga | 15:30–16:00 | 0,5 |
| Qui 17/12 | Linha 12 | `F4.S53` | `F4.S53.P1` Mural SAMU, gate N4 | 07:30–11:30 | 4,0 |
| Qui 17/12 | — | — | Folga: F4.S53.P2 (3 h) não cabe no resto | 11:30–12:30 | 1,0 |
| Qui 17/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Sex 18/12 | Linha 12 | `F4.S53` | `F4.S53.P2` SMS e OEM, só referência | 07:30–10:30 | 3,0 |
| Sex 18/12 | Linha 12 | `F4.S54` | `F4.S54.P1` Checklist TG consolidado | 10:30–12:30 | 2,0 |
| Sex 18/12 | Linha 12 | `F4.S54` | `F4.S54.P1` Checklist TG consolidado | 13:00–14:00 | 1,0 |

### Semana 2026-W52 (21/12–24/12/2026)

Sexta 25/12 é Natal. Não entra.

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 21/12 | Linha 12 | `F4.S54` | `F4.S54.P2` Go/no-go e arquivo L8/L9 | 07:30–09:30 | 2,0 |
| Seg 21/12 | Linha 6 | `F2.S121` | `F2.S121.P1` device-info e dependências | 09:30–12:30 | 3,0 |
| Seg 21/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Ter 22/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local de eventos | 07:30–10:30 | 3,0 |
| Ter 22/12 | — | — | Folga: F2.S121.P3 (3,5 h) não cabe no resto | 10:30–12:30 | 2,0 |
| Ter 22/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Qua 23/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo e Diagnóstico | 07:30–11:00 | 3,5 |
| Qua 23/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token de push | 11:00–13:00 | 2,0 |
| Qua 23/12 | — | — | Folga | 15:00–16:00 | 1,0 |
| Qui 24/12 | Linha 6 | `F2.S122` | `F2.S122.P1` Perfis OEM embutidos | 07:30–10:30 | 3,0 |
| Qui 24/12 | — | — | Folga: F2.S122.P2 (6 h) não cabe; sexta é feriado | 10:30–12:30 | 2,0 |
| Qui 24/12 | — | — | Folga | 13:00–14:00 | 1,0 |

### Semana 2026-W53 (28/12–31/12/2026)

Sexta 01/01/2027 é Ano Novo. Não entra.

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 28/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Módulo nativo OemSettings | 07:30–12:30 | 5,0 |
| Seg 28/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Módulo nativo OemSettings | 13:00–14:00 | 1,0 |
| Ter 29/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Máquina protection-state | 07:30–11:30 | 4,0 |
| Ter 29/12 | — | — | Folga: F2.S122.P5 (3 h) não cabe no resto | 11:30–12:30 | 1,0 |
| Ter 29/12 | — | — | Folga | 13:00–14:00 | 1,0 |
| Qua 30/12 | Linha 6 | `F2.S122` | `F2.S122.P5` UI multi-OEM | 07:30–10:30 | 3,0 |
| Qua 30/12 | — | — | Folga: F2.S123.P1 (4 h) não cabe no resto | 10:30–13:00 | 2,5 |
| Qua 30/12 | — | — | Folga | 15:00–16:00 | 1,0 |
| Qui 31/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 07:30–11:30 | 4,0 |
| Qui 31/12 | — | — | Folga: F2.S123.P2 (4 h) não cabe; sexta é feriado | 11:30–12:30 | 1,0 |
| Qui 31/12 | — | — | Folga | 13:00–14:00 | 1,0 |

### Semana 2027-W01 (04/01–05/01/2027)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 04/01 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS, localização em segundo plano e BOOT | 07:30–11:30 | 4,0 |
| Seg 04/01 | — | — | Folga: F2.S123.P3 (3 h) não cabe no resto | 11:30–12:30 | 1,0 |
| Seg 04/01 | — | — | Folga | 13:00–14:00 | 1,0 |
| Ter 05/01 | Linha 6 | `F2.S123` | `F2.S123.P3` Heartbeat de cobertura | 07:30–10:30 | 3,0 |

## 4. Grok Bot — sexta ao meio-dia

Ritual: `docs/05_progresso/geral/GROK_BOT_SEXTA_MEIO_DIA.md`.
Quadro desta semana: [`quadro_semanal-2026_S50.md`](quadro_semanal-2026_S50.md).
