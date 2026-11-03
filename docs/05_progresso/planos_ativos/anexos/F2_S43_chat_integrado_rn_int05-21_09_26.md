# Anexo F2.S43 — Chat integrado e RN-INT-05

> Fase: **F2.S43** · Plano: [`../contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](../contingencia_operadores_cuidador_chat-21_09_26-11_57.md)
> Base I4: [`I4_chat_sos-16_09_26.md`](./I4_chat_sos-16_09_26.md)
> Criado: 21/09/2026 11:57

## 1. Definição «completo» vs «hoje»

| Camada | Hoje (pós I4 + F2.S35) | Alvo F2.S43 |
|--------|---------------------|----------|
| Persistência mensagens CRU | `AttendanceMessage` SAMU | **Igual** (RN-INT-05) |
| APK titular/contato | Aba 192 + canal alerta contatos (pânico) | MVP: UX unificada pós-SOS; contatos pânico **paralelo** onde RN exigir |
| Operador web Bot_Pan | Sem chat SAMU | Painel M2M ou link mesa SAMU |
| Cuidador | Mesmo endpoint chat se SOS feito | Rótulo e paciente explícitos |
| Equipe SAMU | Painel nativo | Inalterado |
| Operador VitaGuard no CRU | `OPERATOR` se login app | Distinto de operador **web** F2.S41 |

## 2. Participantes por thread (`attendanceId`)

Uma ocorrência Bot_Pan = **uma** thread SAMU. Participantes **lógicos** (não login SAMU):

| Participante | Envia via | Carimbo TARM |
|--------------|-----------|--------------|
| Titular | Bot_Pan JWT | USR |
| Contato | Bot_Pan JWT | CNT |
| Cuidador | Bot_Pan JWT | CNT (display «Cuidador») |
| Operador app/web | Bot_Pan JWT | OPR |
| TARM/REG/RO | User SAMU | USR SAMU |

**Contingência:** se operador web F2.S43.P2 atrasar, participantes Bot_Pan continuam titular/contato/cuidador/app — TARM não regredir.

## 3. Fases MVP vs completo

| Nível | Escopo | Flag sugerida |
|-------|--------|---------------|
| **MVP (F2.S43.P3)** | Uma entrada «Atendimento SAMU» no APK; histórico só CRU; alerta contatos separado em pânico | `CHAT_INTEGRATED_UI=mvp` |
| **Completo** | Timeline única leitura: últimas msgs CRU + status contatos (sem duplicar texto) | `CHAT_INTEGRATED_UI=full` |
| **Fallback** | Duas abas (estado 21/09) | flag off |

## 4. Contrato M2M (F2.S43.P1)

Campos já usados I4: `botPanUserId`, `authorKind`, `body`, `attendanceId`.

Proposta extensão **opcional** (versão minor):

- `patientBotPanUserId` — obrigatório quando `authorKind=CONTACT` e autor é cuidador ou contato.
- `authorDisplaySuffix` — ex.: `(cuidador)`.

SAMU e Bot_Pan devem aceitar corpo **sem** campos novos (backward compatible).

## 5. O que **não** fazer (anti-padrões)

- Criar tabela `ChatMessage` paralela no Bot_Pan para CRU.
- Sinc bidirecional Twilio ↔ SAMU para operador web.
- Unificar login Senhas ↔ Bot_Pan (fora RN-BP §9).

## 6. UAT F2.S43.P5 (roteiro)

| # | Cenário | Esperado |
|---|---------|----------|
| 1 | Titular HEALTH SOS + chat | TARM vê USR; resposta no APK |
| 2 | Contato SOS titular pânico | CNT; paciente titular |
| 3 | Cuidador SOS titular HEALTH | CNT cuidador; paciente titular |
| 4 | Operador web responde (se F2.S43.P2 on) | OPR na mesa |
| 5 | Titular BOTH: pânico local + SOS saúde | Dois eventos; **duas** threads CRU distintas |
| 6 | Flag chat off SAMU | 403; APK mensagem clara |
| 7 | Re-SOS 30 min | Reuso attendance I4; chat contínuo |

## 7. Impacto código (checklist dev)

**Bot_Pan**

- `samu-chat.service.ts`, `samu-sos.ts` — metadados paciente/cuidador.
- Web: nova rota operador (permissão F2.S41).
- Mobile: navegação pós-SOS (`SamuCruActions`, `samu.tsx`).

**SAMU**

- `integrations/bot-pan/chat` — validar paciente.
- `AttendanceChatPanel` — render suffix cuidador.
- Contrato M2M OpenAPI / testes contract.
