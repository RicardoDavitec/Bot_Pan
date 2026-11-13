# Cronograma de execução — planos ativos Bot_Pan

> Reestimado em 13/11/2026 (Grok Bot sexta). **Início: segunda 16/11/2026.**
> A fila da semana 09–13/11 (W46) não fechou e recomeça nesta data, na mesma ordem e nas mesmas horas.
> Capacidade: **6 h/dia** (qua **6,5 h**). Jornada: seg/ter/qui/sex **07:30–12:30** e **13:00–14:00**;
> qua **07:30–13:00** e **15:00–16:00**. Sem sáb/dom.
> Feriados nacionais pulados: **20/11 Consciência Negra**, **25/12 Natal**, **01/01 Confraternização**.
> Intervalos **não concorrentes**. Prioridade mantida: `[~]` → Linha 9 → L3/L4 → manuais L1 → L5 → OEM → demo L8.
> **Nota:** `.glpi/agenda.yaml` ainda dedica qua=PET e qui/sex=SAMU; este cronograma é fila Bot_Pan sob pedido do PO.
> Substitui [`cronograma_planos_ativos-05_11_26.md`](cronograma_planos_ativos-05_11_26.md).

- **Início:** 16/11/2026 07:30 (segunda)
- **Fim estimado:** 22/12/2026 09:00
- **Tarefas alocadas:** 50
- **Horas totais:** 154.0 h

## Fechado na semana 09–13/11

Já estavam `[x]` no plano (não entram nesta fila):

- **F1.S90** P0–P3 e **F1.S91** P1–P3 — migração do padrão 12, em 10/11.
- Canal SMS do chip Algar no painel (13/11) — exceção de gate, sem P novo.

Nenhum P da fila W46 passou a `[x]`. Os nove abaixo escorregam:

| Código | Horas | Era |
|--------|------:|-----|
| `F2.S43.P5` | 6.0 | 09/11 07:30–14:00 |
| `F2.S54.P1` | 4.0 | 10/11 07:30–11:30 |
| `F2.S122.P2` | 6.0 | 10/11 11:30–11/11 11:30 |
| `F2.S110.P1` | 2.0 | 11/11 11:30–15:30 |
| `F2.S110.P2` | 2.5 | 11/11 15:30–12/11 09:30 |
| `F2.S110.P3` | 3.0 | 12/11 09:30–12:30 |
| `F2.S110.P4` | 1.5 | 12/11 13:00–13/11 08:00 |
| `F4.S1.P1` | 4.0 | 13/11 08:00–12:00 |
| `F4.S1.P2` | 3.0 | 13/11 12:00–16/11 09:00 |

## 1. Inventário — sessões e tarefas abertas

### Linha 3 — Contingencia

- **F2.S43** [ANDAMENTO]
  - `F2.S43.P5` (ANDAMENTO) — UAT multiator contingencia · **6.0 h** · 16/11 07:30 → 16/11 14:00

### Linha 4 — Sala mensagens

- **F2.S54** [ANDAMENTO]
  - `F2.S54.P1` (ANDAMENTO) — Homolog janela sala OPEN/ACK/CLOSED · **4.0 h** · 17/11 07:30 → 17/11 11:30

### Linha 6 — OEM alarme

- **F2.S122** [ANDAMENTO]
  - `F2.S122.P2` (ANDAMENTO) — Modulo nativo OemSettings · **6.0 h** · 17/11 11:30 → 18/11 11:30

### Linha 9 — PWA

- **F2.S110** [A FAZER]
  - `F2.S110.P1` (A FAZER) — PWA cuidador: troca de abas · **2.0 h** · 18/11 11:30 → 18/11 15:30
  - `F2.S110.P2` (A FAZER) — PWA cuidador: titulares e alertas · **2.5 h** · 18/11 15:30 → 19/11 09:30
  - `F2.S110.P3` (A FAZER) — PWA cuidador: agenda e chat · **3.0 h** · 19/11 09:30 → 19/11 12:30
  - `F2.S110.P4` (A FAZER) — PWA cuidador: aviso so-APK · **1.5 h** · 19/11 13:00 → 23/11 08:00
- **F4.S1** [A FAZER]
  - `F4.S1.P1` (A FAZER) — Homolog PWA checklist triplo · **4.0 h** · 23/11 08:00 → 23/11 12:00
  - `F4.S1.P2` (A FAZER) — Manuais iOS/PWA + go/no-go · **3.0 h** · 23/11 12:00 → 24/11 09:00

### Linha 3 — Contingencia

- **F2.S44** [A FAZER]
  - `F2.S44` (A FAZER) — Flags deploy rollback contingencia · **4.0 h** · 24/11 09:00 → 24/11 13:30
- **F2.S45** [A FAZER]
  - `F2.S45` (A FAZER) — Atualizar RN-BP apos UAT · **2.0 h** · 24/11 13:30 → 25/11 09:00

### Linha 4 — Sala mensagens

- **F2.S55** [A FAZER]
  - `F2.S55` (A FAZER) — Arquivar plano sala em legados · **1.0 h** · 25/11 09:00 → 25/11 10:00

### Linha 1 — Auditoria

- **F1.S1** [A FAZER]
  - `F1.S1.P6` (A FAZER) — Fundacao manuais template/glossario · **2.0 h** · 25/11 10:00 → 25/11 12:00
  - `F1.S1.P7` (A FAZER) — Pipeline MD->HTML/PDF + CI · **2.5 h** · 25/11 12:00 → 26/11 08:00
  - `F1.S1.P8` (A FAZER) — Kit capturas e ilustracoes · **3.0 h** · 26/11 08:00 → 26/11 11:00
  - `F1.S1.P1` (A FAZER) — Manual Titular Panico + A5 · **6.0 h** · 26/11 11:00 → 27/11 11:00
  - `F1.S1.P2` (A FAZER) — Manual Titular Saude · **4.0 h** · 27/11 11:00 → 30/11 09:00
  - `F1.S1.P3` (A FAZER) — Manual Contato de Confianca · **3.0 h** · 30/11 09:00 → 30/11 12:00
  - `F1.S1.P4` (A FAZER) — Manual Cuidador · **3.0 h** · 30/11 12:00 → 01/12 09:00
  - `F1.S1.P5` (A FAZER) — Manual Operador/Admin · **4.0 h** · 01/12 09:00 → 01/12 13:30
  - `F1.S1.P9` (A FAZER) — Publicacao e descoberta por perfil · **2.0 h** · 01/12 13:30 → 02/12 09:00
  - `F1.S1.P11` (A FAZER) — Ajuda contextual catalogo · **3.0 h** · 02/12 09:00 → 02/12 12:00
  - `F1.S1.P12` (A FAZER) — Ajuda contextual icones web · **3.0 h** · 02/12 12:00 → 03/12 08:30
  - `F1.S1.P13` (A FAZER) — Ajuda contextual icones APK · **4.0 h** · 03/12 08:30 → 03/12 12:30
  - `F1.S1.P10` (A FAZER) — Aceite homologacao manuais · **2.0 h** · 03/12 13:00 → 04/12 08:30

### Linha 5 — Perfis

- **F2.S65** [A FAZER]
  - `F2.S65.P1` (A FAZER) — AppReleaseDownload schema · **3.0 h** · 04/12 08:30 → 04/12 11:30
  - `F2.S65.P2` (A FAZER) — Publico-alvo release por perfil · **3.0 h** · 04/12 11:30 → 07/12 08:30
  - `F2.S65.P3` (A FAZER) — Aprovacao como porta distribuicao · **3.0 h** · 07/12 08:30 → 07/12 11:30
  - `F2.S65.P4` (A FAZER) — Relatorio downloads painel · **3.0 h** · 07/12 11:30 → 08/12 08:30
- **F2.S67** [A FAZER]
  - `F2.S67.P1` (A FAZER) — UAT perfis ponta a ponta + CRU · **6.0 h** · 08/12 08:30 → 09/12 08:30
  - `F2.S67.P3` (A FAZER) — Arquivar plano PF em legados · **1.0 h** · 09/12 08:30 → 09/12 09:30

### Linha 6 — OEM

- **F2.S121** [A FAZER]
  - `F2.S121.P1` (A FAZER) — device-info + deps · **3.0 h** · 09/12 09:30 → 09/12 12:30
  - `F2.S121.P2` (A FAZER) — Log local eventos · **3.0 h** · 09/12 12:30 → 10/12 09:00
  - `F2.S121.P3` (A FAZER) — ExitInfo + Diagnostico · **3.5 h** · 10/12 09:00 → 10/12 12:30
  - `F2.S121.P4` (A FAZER) — Fabricante no token push · **2.0 h** · 10/12 13:00 → 11/12 08:30
- **F2.S122** [A FAZER]
  - `F2.S122.P1` (A FAZER) — Perfis OEM embutidos · **3.0 h** · 11/12 08:30 → 11/12 11:30
  - `F2.S122.P3` (A FAZER) — Maquina protection-state · **4.0 h** · 11/12 11:30 → 14/12 09:30
  - `F2.S122.P5` (A FAZER) — UI multi-OEM apos state · **3.0 h** · 14/12 09:30 → 14/12 12:30
- **F2.S123** [A FAZER]
  - `F2.S123.P1` (A FAZER) — Plugin FSI fail-loud · **4.0 h** · 14/12 13:00 → 15/12 10:30
  - `F2.S123.P2` (A FAZER) — FGS / BG location / BOOT · **4.0 h** · 15/12 10:30 → 16/12 08:30
  - `F2.S123.P3` (A FAZER) — Heartbeat cobertura · **3.0 h** · 16/12 08:30 → 16/12 11:30

### Linha 8 — Demo estendida

- **F4.S20** [A FAZER]
  - `F4.S20.P1` (A FAZER) — Demo estendida: APK no portal · **2.0 h** · 16/12 11:30 → 16/12 15:30
  - `F4.S20.P2` (A FAZER) — Demo estendida: elenco e chips · **2.0 h** · 16/12 15:30 → 17/12 09:00
  - `F4.S20.P3` (A FAZER) — Demo estendida: dry-run · **3.0 h** · 17/12 09:00 → 17/12 12:00
- **F4.S21** [A FAZER]
  - `F4.S21.P1` (A FAZER) — Demo: cadastro APK 2 contatos · **3.0 h** · 17/12 12:00 → 18/12 09:00
  - `F4.S21.P2` (A FAZER) — Demo: camuflagem + contato · **2.5 h** · 18/12 09:00 → 18/12 11:30
  - `F4.S21.P3` (A FAZER) — Demo: ciclo socorro+chat+camu · **4.0 h** · 18/12 11:30 → 21/12 09:30
  - `F4.S21.P4` (A FAZER) — Demo: checklist 1-11 · **2.0 h** · 21/12 09:30 → 21/12 11:30
- **F4.S22** [A FAZER]
  - `F4.S22.P1` (A FAZER) — Portao OEM decisao · **2.0 h** · 21/12 11:30 → 21/12 14:00
  - `F4.S22.P2` (A FAZER) — Registrar e encaminhar · **1.5 h** · 22/12 07:30 → 22/12 09:00

## 2–3. Cronograma por semana (segunda a sexta)

### Semana 2026-W47 (16/11–20/11/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 16/11 | Linha 3 | `F2.S43` | `F2.S43.P5` UAT multiator contingencia | 07:30–12:30 | 5.0 |
| Seg 16/11 | Linha 3 | `F2.S43` | `F2.S43.P5` UAT multiator contingencia | 13:00–14:00 | 1.0 |
| Ter 17/11 | Linha 4 | `F2.S54` | `F2.S54.P1` Homolog janela sala OPEN/ACK/CLOSED | 07:30–11:30 | 4.0 |
| Ter 17/11 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 11:30–12:30 | 1.0 |
| Ter 17/11 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 13:00–14:00 | 1.0 |
| Qua 18/11 | Linha 6 | `F2.S122` | `F2.S122.P2` Modulo nativo OemSettings | 07:30–11:30 | 4.0 |
| Qua 18/11 | Linha 9 | `F2.S110` | `F2.S110.P1` PWA cuidador: troca de abas | 11:30–13:00 | 1.5 |
| Qua 18/11 | Linha 9 | `F2.S110` | `F2.S110.P1` PWA cuidador: troca de abas | 15:00–15:30 | 0.5 |
| Qua 18/11 | Linha 9 | `F2.S110` | `F2.S110.P2` PWA cuidador: titulares e alertas | 15:30–16:00 | 0.5 |
| Qui 19/11 | Linha 9 | `F2.S110` | `F2.S110.P2` PWA cuidador: titulares e alertas | 07:30–09:30 | 2.0 |
| Qui 19/11 | Linha 9 | `F2.S110` | `F2.S110.P3` PWA cuidador: agenda e chat | 09:30–12:30 | 3.0 |
| Qui 19/11 | Linha 9 | `F2.S110` | `F2.S110.P4` PWA cuidador: aviso so-APK | 13:00–14:00 | 1.0 |
| Sex 20/11 | — | — | Feriado nacional (sem alocação) | — | — |

### Semana 2026-W48 (23/11–27/11/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 23/11 | Linha 9 | `F2.S110` | `F2.S110.P4` PWA cuidador: aviso so-APK | 07:30–08:00 | 0.5 |
| Seg 23/11 | Linha 9 | `F4.S1` | `F4.S1.P1` Homolog PWA checklist triplo | 08:00–12:00 | 4.0 |
| Seg 23/11 | Linha 9 | `F4.S1` | `F4.S1.P2` Manuais iOS/PWA + go/no-go | 12:00–12:30 | 0.5 |
| Seg 23/11 | Linha 9 | `F4.S1` | `F4.S1.P2` Manuais iOS/PWA + go/no-go | 13:00–14:00 | 1.0 |
| Ter 24/11 | Linha 9 | `F4.S1` | `F4.S1.P2` Manuais iOS/PWA + go/no-go | 07:30–09:00 | 1.5 |
| Ter 24/11 | Linha 3 | `F2.S44` | `F2.S44` Flags deploy rollback contingencia | 09:00–12:30 | 3.5 |
| Ter 24/11 | Linha 3 | `F2.S44` | `F2.S44` Flags deploy rollback contingencia | 13:00–13:30 | 0.5 |
| Ter 24/11 | Linha 3 | `F2.S45` | `F2.S45` Atualizar RN-BP apos UAT | 13:30–14:00 | 0.5 |
| Qua 25/11 | Linha 3 | `F2.S45` | `F2.S45` Atualizar RN-BP apos UAT | 07:30–09:00 | 1.5 |
| Qua 25/11 | Linha 4 | `F2.S55` | `F2.S55` Arquivar plano sala em legados | 09:00–10:00 | 1.0 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P6` Fundacao manuais template/glossario | 10:00–12:00 | 2.0 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P7` Pipeline MD->HTML/PDF + CI | 12:00–13:00 | 1.0 |
| Qua 25/11 | Linha 1 | `F1.S1` | `F1.S1.P7` Pipeline MD->HTML/PDF + CI | 15:00–16:00 | 1.0 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P7` Pipeline MD->HTML/PDF + CI | 07:30–08:00 | 0.5 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P8` Kit capturas e ilustracoes | 08:00–11:00 | 3.0 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 11:00–12:30 | 1.5 |
| Qui 26/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 13:00–14:00 | 1.0 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P1` Manual Titular Panico + A5 | 07:30–11:00 | 3.5 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P2` Manual Titular Saude | 11:00–12:30 | 1.5 |
| Sex 27/11 | Linha 1 | `F1.S1` | `F1.S1.P2` Manual Titular Saude | 13:00–14:00 | 1.0 |

### Semana 2026-W49 (30/11–04/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P2` Manual Titular Saude | 07:30–09:00 | 1.5 |
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P3` Manual Contato de Confianca | 09:00–12:00 | 3.0 |
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P4` Manual Cuidador | 12:00–12:30 | 0.5 |
| Seg 30/11 | Linha 1 | `F1.S1` | `F1.S1.P4` Manual Cuidador | 13:00–14:00 | 1.0 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P4` Manual Cuidador | 07:30–09:00 | 1.5 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P5` Manual Operador/Admin | 09:00–12:30 | 3.5 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P5` Manual Operador/Admin | 13:00–13:30 | 0.5 |
| Ter 01/12 | Linha 1 | `F1.S1` | `F1.S1.P9` Publicacao e descoberta por perfil | 13:30–14:00 | 0.5 |
| Qua 02/12 | Linha 1 | `F1.S1` | `F1.S1.P9` Publicacao e descoberta por perfil | 07:30–09:00 | 1.5 |
| Qua 02/12 | Linha 1 | `F1.S1` | `F1.S1.P11` Ajuda contextual catalogo | 09:00–12:00 | 3.0 |
| Qua 02/12 | Linha 1 | `F1.S1` | `F1.S1.P12` Ajuda contextual icones web | 12:00–13:00 | 1.0 |
| Qua 02/12 | Linha 1 | `F1.S1` | `F1.S1.P12` Ajuda contextual icones web | 15:00–16:00 | 1.0 |
| Qui 03/12 | Linha 1 | `F1.S1` | `F1.S1.P12` Ajuda contextual icones web | 07:30–08:30 | 1.0 |
| Qui 03/12 | Linha 1 | `F1.S1` | `F1.S1.P13` Ajuda contextual icones APK | 08:30–12:30 | 4.0 |
| Qui 03/12 | Linha 1 | `F1.S1` | `F1.S1.P10` Aceite homologacao manuais | 13:00–14:00 | 1.0 |
| Sex 04/12 | Linha 1 | `F1.S1` | `F1.S1.P10` Aceite homologacao manuais | 07:30–08:30 | 1.0 |
| Sex 04/12 | Linha 5 | `F2.S65` | `F2.S65.P1` AppReleaseDownload schema | 08:30–11:30 | 3.0 |
| Sex 04/12 | Linha 5 | `F2.S65` | `F2.S65.P2` Publico-alvo release por perfil | 11:30–12:30 | 1.0 |
| Sex 04/12 | Linha 5 | `F2.S65` | `F2.S65.P2` Publico-alvo release por perfil | 13:00–14:00 | 1.0 |

### Semana 2026-W50 (07/12–11/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 07/12 | Linha 5 | `F2.S65` | `F2.S65.P2` Publico-alvo release por perfil | 07:30–08:30 | 1.0 |
| Seg 07/12 | Linha 5 | `F2.S65` | `F2.S65.P3` Aprovacao como porta distribuicao | 08:30–11:30 | 3.0 |
| Seg 07/12 | Linha 5 | `F2.S65` | `F2.S65.P4` Relatorio downloads painel | 11:30–12:30 | 1.0 |
| Seg 07/12 | Linha 5 | `F2.S65` | `F2.S65.P4` Relatorio downloads painel | 13:00–14:00 | 1.0 |
| Ter 08/12 | Linha 5 | `F2.S65` | `F2.S65.P4` Relatorio downloads painel | 07:30–08:30 | 1.0 |
| Ter 08/12 | Linha 5 | `F2.S67` | `F2.S67.P1` UAT perfis ponta a ponta + CRU | 08:30–12:30 | 4.0 |
| Ter 08/12 | Linha 5 | `F2.S67` | `F2.S67.P1` UAT perfis ponta a ponta + CRU | 13:00–14:00 | 1.0 |
| Qua 09/12 | Linha 5 | `F2.S67` | `F2.S67.P1` UAT perfis ponta a ponta + CRU | 07:30–08:30 | 1.0 |
| Qua 09/12 | Linha 5 | `F2.S67` | `F2.S67.P3` Arquivar plano PF em legados | 08:30–09:30 | 1.0 |
| Qua 09/12 | Linha 6 | `F2.S121` | `F2.S121.P1` device-info + deps | 09:30–12:30 | 3.0 |
| Qua 09/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 12:30–13:00 | 0.5 |
| Qua 09/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 15:00–16:00 | 1.0 |
| Qui 10/12 | Linha 6 | `F2.S121` | `F2.S121.P2` Log local eventos | 07:30–09:00 | 1.5 |
| Qui 10/12 | Linha 6 | `F2.S121` | `F2.S121.P3` ExitInfo + Diagnostico | 09:00–12:30 | 3.5 |
| Qui 10/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token push | 13:00–14:00 | 1.0 |
| Sex 11/12 | Linha 6 | `F2.S121` | `F2.S121.P4` Fabricante no token push | 07:30–08:30 | 1.0 |
| Sex 11/12 | Linha 6 | `F2.S122` | `F2.S122.P1` Perfis OEM embutidos | 08:30–11:30 | 3.0 |
| Sex 11/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 11:30–12:30 | 1.0 |
| Sex 11/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 13:00–14:00 | 1.0 |

### Semana 2026-W51 (14/12–18/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 14/12 | Linha 6 | `F2.S122` | `F2.S122.P3` Maquina protection-state | 07:30–09:30 | 2.0 |
| Seg 14/12 | Linha 6 | `F2.S122` | `F2.S122.P5` UI multi-OEM apos state | 09:30–12:30 | 3.0 |
| Seg 14/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 13:00–14:00 | 1.0 |
| Ter 15/12 | Linha 6 | `F2.S123` | `F2.S123.P1` Plugin FSI fail-loud | 07:30–10:30 | 3.0 |
| Ter 15/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 10:30–12:30 | 2.0 |
| Ter 15/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 13:00–14:00 | 1.0 |
| Qua 16/12 | Linha 6 | `F2.S123` | `F2.S123.P2` FGS / BG location / BOOT | 07:30–08:30 | 1.0 |
| Qua 16/12 | Linha 6 | `F2.S123` | `F2.S123.P3` Heartbeat cobertura | 08:30–11:30 | 3.0 |
| Qua 16/12 | Linha 8 | `F4.S20` | `F4.S20.P1` Demo estendida: APK no portal | 11:30–13:00 | 1.5 |
| Qua 16/12 | Linha 8 | `F4.S20` | `F4.S20.P1` Demo estendida: APK no portal | 15:00–15:30 | 0.5 |
| Qua 16/12 | Linha 8 | `F4.S20` | `F4.S20.P2` Demo estendida: elenco e chips | 15:30–16:00 | 0.5 |
| Qui 17/12 | Linha 8 | `F4.S20` | `F4.S20.P2` Demo estendida: elenco e chips | 07:30–09:00 | 1.5 |
| Qui 17/12 | Linha 8 | `F4.S20` | `F4.S20.P3` Demo estendida: dry-run | 09:00–12:00 | 3.0 |
| Qui 17/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 12:00–12:30 | 0.5 |
| Qui 17/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 13:00–14:00 | 1.0 |
| Sex 18/12 | Linha 8 | `F4.S21` | `F4.S21.P1` Demo: cadastro APK 2 contatos | 07:30–09:00 | 1.5 |
| Sex 18/12 | Linha 8 | `F4.S21` | `F4.S21.P2` Demo: camuflagem + contato | 09:00–11:30 | 2.5 |
| Sex 18/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 11:30–12:30 | 1.0 |
| Sex 18/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 13:00–14:00 | 1.0 |

### Semana 2026-W52 (21/12–25/12/2026)

| Dia | Plano | Sessão | Tarefa | Janela | h |
|-----|-------|--------|--------|--------|---|
| Seg 21/12 | Linha 8 | `F4.S21` | `F4.S21.P3` Demo: ciclo socorro+chat+camu | 07:30–09:30 | 2.0 |
| Seg 21/12 | Linha 8 | `F4.S21` | `F4.S21.P4` Demo: checklist 1-11 | 09:30–11:30 | 2.0 |
| Seg 21/12 | Linha 8 | `F4.S22` | `F4.S22.P1` Portao OEM decisao | 11:30–12:30 | 1.0 |
| Seg 21/12 | Linha 8 | `F4.S22` | `F4.S22.P1` Portao OEM decisao | 13:00–14:00 | 1.0 |
| Ter 22/12 | Linha 8 | `F4.S22` | `F4.S22.P2` Registrar e encaminhar | 07:30–09:00 | 1.5 |
| Sex 25/12 | — | — | Feriado nacional (sem alocação) | — | — |

## 4. Grok Bot — sexta ao meio-dia

Ritual: `docs/05_progresso/geral/GROK_BOT_SEXTA_MEIO_DIA.md`.
Espelho GLPI 15817: `tools/glpi/bin/glpi-ticket-mirror`.
Próximo P da fila: **F2.S43.P5** em 16/11 07:30–14:00.
