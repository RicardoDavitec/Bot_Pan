# Anexo F2.S31 — Flags efetivas + rótulo intermedia

> Fase **F2.S31** · Plano pai: `refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`  
> UAT 18/09 10:28 (Docker novo): SOS sempre na Fila 1; Header TARM só após clique no regulador; ficha Novo atendimento não importa.

## Rótulo

- `TARM intermedia pedido de socorro Pânico`
- `TARM intermedia pedido de socorro Saúde` (mesma palavra, simetria)
- Chaves `system_config` **não** mudam (`BOT_PAN_TARM_MEDIATE_*`)
- Hint: **«TARM atende direto»** = importar evento no hub. **Não** desvia o SOS da Fila 1.

## O que o UAT provou

A Fila 1 (`listQueue`) só inclui `AGUARDANDO_REGULACAO` (e depois EM_REGULACAO…). **Não** inclui `TARM_REGISTRADO`.  
Protocolo + chat + linha na Fila 1 = SOS I4 (`holdAtTarm` falso). O checkbox TARM **não está mudando o status**.

Cadeia:

1. `BotPanSosService.createSos` → `resolveSosIntakeLane` → se não `tarm`, `holdAtTarm: false`.
2. `createFromTarm` grava `AGUARDANDO_REGULACAO` e `TARM_CONCLUIDO` na hora.
3. Se já existe ocorrência com o mesmo `botPanEventId`, **retorna ela** e ignora `holdAtTarm` (re-SOS preso na Fila 1).
4. TARM `GET /tarm/bot-pan/pending` filtra `TARM_REGISTRADO` → lista vazia → card âmbar some.
5. Header do shell só muda com `setAttendance`. Clique na Fila 1 (regulação) seta o Header. `applyPendingSos` **não** seta. Submit da ficha 192 seta — SOS intermediado nunca chega lá.

## Correção (P2)

- Com `tarmMediate*` on para o `eventType` do SOS: **proibido** lane `legacy`.
- REG auto **off** → **proibido** `AGUARDANDO_REGULACAO` na criação.
- Reuso: se a ocorrência existente está na Fila 1 e a lane agora é `tarm`, **voltar** para `TARM_REGISTRADO` (ou criar nova se a antiga já foi regulada). Não devolver legado calado.
- Log/auditoria `sosLane=` sempre (hoje só se `!== legacy`).

## Correção (P3) — mesa TARM como chamada que chega

Comportamento pedido: igual a uma ligação 192 que já abriu ficha.

- Ao surgir SOS `TARM_REGISTRADO`: preencher ficha **e** `setAttendance` (Header).
- Chat no mesmo `attendanceId`.
- Botão **Encaminhar à regulação** → aí sim Fila 1.
- Banner origem Botão do Pânico; prontuário se `sigsPatientRef`.
- Ligação 192 manual: busca SIGS inalterada.

Não basta o card âmbar se o TARM não clicar. Preferir auto-abrir o mais recente (ou o único pendente da posição).

## Aceite

| Flag | SOS pânico (APK ou web Eventos) | TARM | Fila 1 |
|------|----------------------------------|------|--------|
| Intermedia TARM on, REG auto off | protocolo + chat | Header + ficha preenchidos | vazio até Encaminhar |
| Intermedia off, REG auto off | I4 legado (hoje) | — | linha imediata |
| REG auto on + titular saúde + SIGS | linha na regulação com banner Bot_Pan | não segura na TARM | visível |

Ctrl+F5 depois de salvar flags; novo SOS (não reaproveitar protocolo da Fila 1 anterior).
