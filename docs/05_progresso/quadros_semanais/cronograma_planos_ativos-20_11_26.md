# Cronograma de execução — planos ativos Bot_Pan

> Replanejado em **20/11/2026** (Grok Bot, sexta 12:00). Substitui a fila de [`cronograma_planos_ativos-05_11_26.md`](cronograma_planos_ativos-05_11_26.md).
> **Início:** segunda 23/11/2026 07:30. Capacidade: **6 h/dia** (qua **6,5 h**).
> Jornada: seg/ter/qui/sex **07:30–12:30** e **13:00–14:00**; qua **07:30–13:00** e **15:00–16:00**.
> Sem sábado, domingo ou feriado nacional (**25/12** e **01/01** caem na sexta e ficam de fora).
> Intervalos dos P **não se sobrepõem**.
> Fila: manuais da Linha 1 (escorregaram na W47) → testes da Linha 11 → teste geral da Linha 12 → OEM (Linha 6) → demo (Linha 8).
> Fora da fila: Linhas 3, 4 e 5 (arquivadas em 18/11); **F2.S110** (PEND-20261118-003); **F4.S1** (absorvida por **F4.S50**).
> Horas de L1, L6 e L8 vêm do cronograma de 05/11. Horas de L11 e L12 são estimativa desta sexta (o plano não trazia duração).

- **Início:** 2026-11-23 07:30
- **Fim estimado:** 2026-12-30 08:00
- **Tarefas alocadas:** 49
- **Horas totais:** 159.0 h

## 0. Semana encerrada — 2026-W47 (16/11–20/11)

Sexta 20/11 é feriado (Consciência Negra): a jornada da semana era seg–qui. O git da semana só tem commits em **18/11**.

| Previsto no cronograma de 05/11 | Resultado |
|----------------------------------|-----------|
| `F4.S1.P2` (resto), `F2.S44`, `F2.S45`, `F2.S55` | Saíram da fila: F4.S1 absorvida pela L12; Linhas 3 e 4 arquivadas em 18/11 |
| `F1.S1.P6`, `P7`, `P8`, `P1` e o trecho de `P2` | **Escorregou.** Continuam `[ ]`. Recomeçam em 23/11 07:30 |
| (não estava na W47) L11 `F1.S110`–`F2.S142` e L12 `F1.S120` | **Fechou em 18/11** e já estava `[x]` |

## 1. Inventário — tarefas abertas reestimadas

### Linha 1 — Auditoria

- **F1.S1**
  - `F1.S1.P6` — Fundacao manuais template/glossario · **2.0 h** · 23/11 07:30 → 23/11 09:30 · cronograma 05/11
  - `F1.S1.P7` — Pipeline MD->HTML/PDF + CI · **2.5 h** · 23/11 09:30 → 23/11 12:00 · cronograma 05/11
  - `F1.S1.P8` — Kit capturas e ilustracoes · **3.0 h** · 23/11 12:00 → 24/11 09:00 · cronograma 05/11
  - `F1.S1.P1` — Manual Titular Panico + A5 · **6.0 h** · 24/11 09:00 → 25/11 09:00 · cronograma 05/11
  - `F1.S1.P2` — Manual Titular Saude · **4.0 h** · 25/11 09:00 → 25/11 13:00 · cronograma 05/11
  - `F1.S1.P3` — Manual Contato de Confianca · **3.0 h** · 25/11 15:00 → 26/11 09:30 · cronograma 05/11
  - `F1.S1.P4` — Manual Cuidador · **3.0 h** · 26/11 09:30 → 26/11 12:30 · cronograma 05/11
  - `F1.S1.P5` — Manual Operador/Admin · **4.0 h** · 26/11 13:00 → 27/11 10:30 · cronograma 05/11
  - `F1.S1.P9` — Publicacao e descoberta por perfil · **2.0 h** · 27/11 10:30 → 27/11 12:30 · cronograma 05/11
  - `F1.S1.P11` — Ajuda contextual catalogo · **3.0 h** · 27/11 13:00 → 30/11 09:30 · cronograma 05/11
  - `F1.S1.P12` — Ajuda contextual icones web · **3.0 h** · 30/11 09:30 → 30/11 12:30 · cronograma 05/11
  - `F1.S1.P13` — Ajuda contextual icones APK · **4.0 h** · 30/11 13:00 → 01/12 10:30 · cronograma 05/11
  - `F1.S1.P10` — Aceite homologacao manuais · **2.0 h** · 01/12 10:30 → 01/12 12:30 · cronograma 05/11
### Linha 11 — Niveis

- **F3.S20**
  - `F3.S20.P1` — Specs backend matriz/guards · **4.0 h** · 01/12 13:00 → 02/12 10:30 · estimativa 20/11
  - `F3.S20.P2` — Roteiro manual N1-N4 · **4.0 h** · 02/12 10:30 → 03/12 08:00 · estimativa 20/11
- **F4.S40**
  - `F4.S40.P1` — Checklist NA · **4.0 h** · 03/12 08:00 → 03/12 12:00 · estimativa 20/11
  - `F4.S40.P2` — Aceite linha 11 · **2.0 h** · 03/12 12:00 → 04/12 08:00 · estimativa 20/11
### Linha 12 — Teste geral

- **F3.S30**
  - `F3.S30.P1` — Roteiro smoke N1/N2 · **3.0 h** · 04/12 08:00 → 04/12 11:00 · estimativa 20/11
  - `F3.S30.P2` — Dry-run N1/N2 · **4.0 h** · 04/12 11:00 → 07/12 09:00 · estimativa 20/11
- **F4.S50**
  - `F4.S50.P1` — Checklist triplo PWA · **4.0 h** · 07/12 09:00 → 07/12 13:30 · herda F4.S1.P1
  - `F4.S50.P2` — Manuais PWA + go/no-go parcial · **3.0 h** · 07/12 13:30 → 08/12 10:00 · herda F4.S1.P2
- **F4.S51**
  - `F4.S51.P1` — Roteiro 11 itens · **4.0 h** · 08/12 10:00 → 09/12 08:00 · estimativa 20/11
  - `F4.S51.P2` — Registrar resultado · **2.0 h** · 09/12 08:00 → 09/12 10:00 · estimativa 20/11
- **F4.S52**
  - `F4.S52.P1` — Multiperfil + CRU · **6.0 h** · 09/12 10:00 → 10/12 09:30 · herda UAT perfis 6 h
  - `F4.S52.P2` — Multiator (se SAMU on) · **6.0 h** · 10/12 09:30 → 11/12 09:30 · herda UAT multiator 6 h
- **F4.S53**
  - `F4.S53.P1` — Mural SAMU · **3.0 h** · 11/12 09:30 → 11/12 12:30 · estimativa 20/11
  - `F4.S53.P2` — SMS + OEM refs · **3.0 h** · 11/12 13:00 → 14/12 09:30 · estimativa 20/11
- **F4.S54**
  - `F4.S54.P1` — Checklist TG · **3.0 h** · 14/12 09:30 → 14/12 12:30 · estimativa 20/11
  - `F4.S54.P2` — Go/no-go + arquivo L8/L9 · **2.0 h** · 14/12 13:00 → 15/12 08:30 · estimativa 20/11
### Linha 6 — OEM

- **F2.S121**
  - `F2.S121.P1` — device-info + deps · **3.0 h** · 15/12 08:30 → 15/12 11:30 · cronograma 05/11
  - `F2.S121.P2` — Log local eventos · **3.0 h** · 15/12 11:30 → 16/12 08:30 · cronograma 05/11
  - `F2.S121.P3` — ExitInfo + Diagnostico · **3.5 h** · 16/12 08:30 → 16/12 12:00 · cronograma 05/11
  - `F2.S121.P4` — Fabricante no token push · **2.0 h** · 16/12 12:00 → 16/12 16:00 · cronograma 05/11
- **F2.S122**
  - `F2.S122.P2` — Modulo nativo OemSettings · **6.0 h** · 17/12 07:30 → 17/12 14:00 · cronograma 05/11
  - `F2.S122.P1` — Perfis OEM embutidos · **3.0 h** · 18/12 07:30 → 18/12 10:30 · cronograma 05/11
  - `F2.S122.P3` — Maquina protection-state · **4.0 h** · 18/12 10:30 → 21/12 08:30 · cronograma 05/11
  - `F2.S122.P5` — UI multi-OEM apos state · **3.0 h** · 21/12 08:30 → 21/12 11:30 · cronograma 05/11
- **F2.S123**
  - `F2.S123.P1` — Plugin FSI fail-loud · **4.0 h** · 21/12 11:30 → 22/12 09:30 · cronograma 05/11
  - `F2.S123.P2` — FGS / BG location / BOOT · **4.0 h** · 22/12 09:30 → 22/12 14:00 · cronograma 05/11
  - `F2.S123.P3` — Heartbeat cobertura · **3.0 h** · 23/12 07:30 → 23/12 10:30 · cronograma 05/11
### Linha 8 — Demo

- **F4.S20**
  - `F4.S20.P1` — Demo estendida: APK no portal · **2.0 h** · 23/12 10:30 → 23/12 12:30 · cronograma 05/11
  - `F4.S20.P2` — Demo estendida: elenco e chips · **2.0 h** · 23/12 12:30 → 24/12 08:00 · cronograma 05/11
  - `F4.S20.P3` — Demo estendida: dry-run · **3.0 h** · 24/12 08:00 → 24/12 11:00 · cronograma 05/11
- **F4.S21**
  - `F4.S21.P1` — Demo: cadastro APK 2 contatos · **3.0 h** · 24/12 11:00 → 28/12 08:00 · cronograma 05/11
  - `F4.S21.P2` — Demo: camuflagem + contato · **2.5 h** · 28/12 08:00 → 28/12 10:30 · cronograma 05/11
  - `F4.S21.P3` — Demo: ciclo socorro+chat+camu · **4.0 h** · 28/12 10:30 → 29/12 08:30 · cronograma 05/11
  - `F4.S21.P4` — Demo: checklist 1-11 · **2.0 h** · 29/12 08:30 → 29/12 10:30 · cronograma 05/11
- **F4.S22**
  - `F4.S22.P1` — Portao OEM decisao · **2.0 h** · 29/12 10:30 → 29/12 12:30 · cronograma 05/11
  - `F4.S22.P2` — Registrar e encaminhar · **1.5 h** · 29/12 13:00 → 30/12 08:00 · cronograma 05/11

## 2. Cronograma por semana (segunda a sexta)

### Semana 2026-W48 (23/11/2026–27/11/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 23/11 | Linha 1 | `F1.S1` | `F1.S1.P6` Fundacao manuais template/glossario | 07:30–09:30 | 2.0 |
| Seg 23/11 | Linha 1 | `F1.S1` | `F1.S1.P7` Pipeline MD->HTML/PDF + CI | 09:30–12:00 | 2.5 |
| Seg 23/11 | Linha 1 | `F1.S1` | `F1.S1.P8` Kit capturas e ilustracoes | 12:00–12:30 | 0.5 |
| Seg 23/11 | Linha 1 | `F1.S1` | `F1.S1.P8` Kit capturas e ilustracoes | 13:00–14:00 | 1.0 |
| Ter 24/11 | Linha 1 | `F1.S1` | `F1.S1.P8` Kit capturas e ilustracoes | 07:30–09:00 | 1.5 |
| Ter 24/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 09:00–12:30 | 3.5 |
| Ter 24/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 13:00–14:00 | 1.0 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 07:30–09:00 | 1.5 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P2` Manual Titular Saude | 09:00–13:00 | 4.0 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P3` Manual Contato de Confianca | 15:00–16:00 | 1.0 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P3` Manual Contato de Confianca | 07:30–09:30 | 2.0 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P4` Manual Cuidador | 09:30–12:30 | 3.0 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P5` Manual Operador/Admin | 13:00–14:00 | 1.0 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P5` Manual Operador/Admin | 07:30–10:30 | 3.0 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P9` Publicacao e descoberta por perfil | 10:30–12:30 | 2.0 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P11` Ajuda contextual catalogo | 13:00–14:00 | 1.0 |

### Semana 2026-W49 (30/11/2026–04/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P11` Ajuda contextual catalogo | 07:30–09:30 | 2.0 |
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P12` Ajuda contextual icones web | 09:30–12:30 | 3.0 |
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P13` Ajuda contextual icones APK | 13:00–14:00 | 1.0 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P13` Ajuda contextual icones APK | 07:30–10:30 | 3.0 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P10` Aceite homologacao manuais | 10:30–12:30 | 2.0 |
| Ter 01/12 | Linha 11 | `F3.S20` | `F3.S20.P1` Specs backend matriz/guards | 13:00–14:00 | 1.0 |
| Qua 02/12 | Linha 11 | `F3.S20` | `F3.S20.P1` Specs backend matriz/guards | 07:30–10:30 | 3.0 |
| Qua 02/12 | Linha 11 | `F3.S20` | `F3.S20.P2` Roteiro manual N1-N4 | 10:30–13:00 | 2.5 |
| Qua 02/12 | Linha 11 | `F3.S20` | `F3.S20.P2` Roteiro manual N1-N4 | 15:00–16:00 | 1.0 |
| Qui 03/12 | Linha 11 | `F3.S20` | `F3.S20.P2` Roteiro manual N1-N4 | 07:30–08:00 | 0.5 |
| Qui 03/12 | Linha 11 | `F4.S40` | `F4.S40.P1` Checklist NA | 08:00–12:00 | 4.0 |
| Qui 03/12 | Linha 11 | `F4.S40` | `F4.S40.P2` Aceite linha 11 | 12:00–12:30 | 0.5 |
| Qui 03/12 | Linha 11 | `F4.S40` | `F4.S40.P2` Aceite linha 11 | 13:00–14:00 | 1.0 |
| Sex 04/12 | Linha 11 | `F4.S40` | `F4.S40.P2` Aceite linha 11 | 07:30–08:00 | 0.5 |
| Sex 04/12 | Linha 12 | `F3.S30` | `F3.S30.P1` Roteiro smoke N1/N2 | 08:00–11:00 | 3.0 |
| Sex 04/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 11:00–12:30 | 1.5 |
| Sex 04/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 13:00–14:00 | 1.0 |

### Semana 2026-W50 (07/12/2026–11/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 07/12 | Linha 12 | `F3.S30` | `F3.S30.P2` Dry-run N1/N2 | 07:30–09:00 | 1.5 |
| Seg 07/12 | Linha 12 | `F4.S50` | `F4.S50.P1` Checklist triplo PWA | 09:00–12:30 | 3.5 |
| Seg 07/12 | Linha 12 | `F4.S50` | `F4.S50.P1` Checklist triplo PWA | 13:00–13:30 | 0.5 |
| Seg 07/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA + go/no-go parcial | 13:30–14:00 | 0.5 |
| Ter 08/12 | Linha 12 | `F4.S50` | `F4.S50.P2` Manuais PWA + go/no-go parcial | 07:30–10:00 | 2.5 |
| Ter 08/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 10:00–12:30 | 2.5 |
| Ter 08/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 13:00–14:00 | 1.0 |
| Qua 09/12 | Linha 12 | `F4.S51` | `F4.S51.P1` Roteiro 11 itens | 07:30–08:00 | 0.5 |
| Qua 09/12 | Linha 12 | `F4.S51` | `F4.S51.P2` Registrar resultado | 08:00–10:00 | 2.0 |
| Qua 09/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 10:00–13:00 | 3.0 |
| Qua 09/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 15:00–16:00 | 1.0 |
| Qui 10/12 | Linha 12 | `F4.S52` | `F4.S52.P1` Multiperfil + CRU | 07:30–09:30 | 2.0 |
| Qui 10/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 09:30–12:30 | 3.0 |
| Qui 10/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 13:00–14:00 | 1.0 |
| Sex 11/12 | Linha 12 | `F4.S52` | `F4.S52.P2` Multiator (se SAMU on) | 07:30–09:30 | 2.0 |
| Sex 11/12 | Linha 12 | `F4.S53` | `F4.S53.P1` Mural SAMU | 09:30–12:30 | 3.0 |
| Sex 11/12 | Linha 12 | `F4.S53` | `F4.S53.P2` SMS + OEM refs | 13:00–14:00 | 1.0 |

### Semana 2026-W51 (14/12/2026–18/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 14/12 | Linha 12 | `F4.S53` | `F4.S53.P2` SMS + OEM refs | 07:30–09:30 | 2.0 |
| Seg 14/12 | Linha 12 | `F4.S54` | `F4.S54.P1` Checklist TG | 09:30–12:30 | 3.0 |
| Seg 14/12 | Linha 12 | `F4.S54` | `F4.S54.P2` Go/no-go + arquivo L8/L9 | 13:00–14:00 | 1.0 |
| Ter 15/12 | Linha 12 | `F4.S54` | `F4.S54.P2` Go/no-go + arquivo L8/L9 | 07:30–08:30 | 1.0 |
| Ter 15/12 | Linha 6 | `F2.S121` | `F2.S121.P1` device-info + deps | 08:30–11:30 | 3.0 |
| Ter 15/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 11:30–12:30 | 1.0 |
| Ter 15/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 13:00–14:00 | 1.0 |
| Qua 16/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 07:30–08:30 | 1.0 |
| Qua 16/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo + Diagnostico | 08:30–12:00 | 3.5 |
| Qua 16/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token push | 12:00–13:00 | 1.0 |
| Qua 16/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token push | 15:00–16:00 | 1.0 |
| Qui 17/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 07:30–12:30 | 5.0 |
| Qui 17/12 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 13:00–14:00 | 1.0 |
| Sex 18/12 | Linha 6 | `F2.S122` | `F2.S122.P1` Perfis OEM embutidos | 07:30–10:30 | 3.0 |
| Sex 18/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 10:30–12:30 | 2.0 |
| Sex 18/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 13:00–14:00 | 1.0 |

### Semana 2026-W52 (21/12/2026–25/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 21/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 07:30–08:30 | 1.0 |
| Seg 21/12 | Linha 6 | `F2.S122` | `F2.S122.P5` UI multi-OEM apos state | 08:30–11:30 | 3.0 |
| Seg 21/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 11:30–12:30 | 1.0 |
| Seg 21/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 13:00–14:00 | 1.0 |
| Ter 22/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 07:30–09:30 | 2.0 |
| Ter 22/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 09:30–12:30 | 3.0 |
| Ter 22/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 13:00–14:00 | 1.0 |
| Qua 23/12 | Linha 6 | `F2.S123` | `F2.S123.P3` Heartbeat cobertura | 07:30–10:30 | 3.0 |
| Qua 23/12 | Linha 8 | `F4.S20` | `F4.S20.P1` Demo estendida: APK no portal | 10:30–12:30 | 2.0 |
| Qua 23/12 | Linha 8 | `F4.S20` | `F4.S20.P2` Demo estendida: elenco e chips | 12:30–13:00 | 0.5 |
| Qua 23/12 | Linha 8 | `F4.S20` | `F4.S20.P2` Demo estendida: elenco e chips | 15:00–16:00 | 1.0 |
| Qui 24/12 | Linha 8 | `F4.S20` | `F4.S20.P2` Demo estendida: elenco e chips | 07:30–08:00 | 0.5 |
| Qui 24/12 | Linha 8 | `F4.S20` | `F4.S20.P3` Demo estendida: dry-run | 08:00–11:00 | 3.0 |
| Qui 24/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 11:00–12:30 | 1.5 |
| Qui 24/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 13:00–14:00 | 1.0 |
| Sex 25/12 | — | — | Feriado nacional | — | — |

### Semana 2026-W53 (28/12/2026–01/01/2027)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 28/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 07:30–08:00 | 0.5 |
| Seg 28/12 | Linha 8 | `F4.S21` | `F4.S21.P2` Demo: camuflagem + contato | 08:00–10:30 | 2.5 |
| Seg 28/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 10:30–12:30 | 2.0 |
| Seg 28/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 13:00–14:00 | 1.0 |
| Ter 29/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 07:30–08:30 | 1.0 |
| Ter 29/12 | Linha 8 | `F4.S21` | `F4.S21.P4` Demo: checklist 1-11 | 08:30–10:30 | 2.0 |
| Ter 29/12 | Linha 8 | `F4.S22` | `F4.S22.P1` Portao OEM decisao | 10:30–12:30 | 2.0 |
| Ter 29/12 | Linha 8 | `F4.S22` | `F4.S22.P2` Registrar e encaminhar | 13:00–14:00 | 1.0 |
| Qua 30/12 | Linha 8 | `F4.S22` | `F4.S22.P2` Registrar e encaminhar | 07:30–08:00 | 0.5 |
| Sex 01/01 | — | — | Feriado nacional | — | — |

## 3. Próxima semana no chamado 15817

Espelho só dos P que **começam** entre 23/11 e 27/11. `F1.S1.P11` termina na segunda 30/11.

## 4. Grok Bot — sexta ao meio-dia

Ritual: `docs/05_progresso/geral/GROK_BOT_SEXTA_MEIO_DIA.md`.
