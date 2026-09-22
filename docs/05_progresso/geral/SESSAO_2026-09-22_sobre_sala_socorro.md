# Sessão 2026-09-22 — Sobre, versão do painel e plano da sala de socorro

> Encerrada: 22/09/2026 15:06 · Branch: `main`

## Sumário executivo

Aba Sobre nos painéis e nos aplicativos, com versão progressiva do painel web (`0.2.1`, build 1). Docker backend/frontend do Botão do Pânico recriado. Plano **SL0–SL5** documentado para a manhã de 23/09; nenhum código da sala foi escrito hoje.

## Commits (hoje)

| Hash | Item |
| --- | --- |
| `f202d46` | UAT CO0–CO2 e CO3.P5 no teclado |
| `7b142c7` | Escala, busca de cuidador e teclado |
| `6d4a9d2` | Nova senha, aba Pessoas e endereço |
| `251eef1` | Registro AAB VitaGuard vc52 |
| `5145bb8` | Aba Sobre e versão progressiva do painel |
| *(este)* | Plano SL e encerramento |

## Entregue

- Sobre: painel Safe Vida `0.2.1 (build 1)`, VitaGuard, crédito da Prefeitura e do analista.
- `apps/web/package.json`: `version` + `panelBuild` como fonte da versão do painel.
- Plano linha 4: `docs/05_progresso/planos_ativos/sala_mensagens_evento_socorro-22_09_26-15_06.md`.

## Problemas

| Sintoma | Causa / correção |
| --- | --- |
| `apps/mobile/android/` sujo | Prebuild local do APK. Ficou de fora do commit. |
| Pedido da sala recusado no chat | Reescrito como plano SL, sem código. |

## Decisões

- Sala do socorro é linha nova (SL), não extensão de `CaregiverDirectMessage` nem de `AttendanceMessage`.
- Conversa entre duas pessoas não cruza para o SAMU neste plano.
- Implementação começa 23/09 08:00 (SL0).

## Próximas ações

- SL0.P1 de manhã: confirmar se o cuidador entra também em evento `PANIC`.
- Não commitar `apps/mobile/android/`.
