---
id: DIC-018
tipo: dicionario_dados
titulo: "Dicionario de dados – PanicEvent"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# PanicEvent

## Finalidade
Tabela Prisma `PanicEvent` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| public_code | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| triggered_by_user_id | String? | sim | — | S4.P6 (SUG-018): quem apertou o botao (titular ou cuidador vinculado); userId e sempre a vitima. | A DEFINIR | schema.prisma |
| triggered_by_role | UserRole? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| device_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| sub_event | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| status | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| room_opened_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| room_opened_by_user_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| acknowledged_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| acknowledged_by_id | String? | sim | — | S2.P1 (SUG-025): quem reconheceu (contato ou operador). Visualizar NAO altera status. | A DEFINIR | schema.prisma |
| first_viewed_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| first_viewed_by_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| closed_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| closed_by_id | String? | sim | — | S4.P9: encerramento pelo operador (quem, motivo, observacao e quando o grupo foi avisado). | A DEFINIR | schema.prisma |
| close_reason | OperatorCloseReason? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| close_note | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| close_notified_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| samu_protocol | String? | sim | — | I3.P3 — protocolo SAMU após importação TARM | A DEFINIR | schema.prisma |
| samu_attendance_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| samu_status | String? | sim | — | S2.P3 (SUG-027): eixo SAMU (IMPORTED...) separado de `status` (atendimento). | A DEFINIR | schema.prisma |
| event_type | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| trigger_mode | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| health_risk_profile | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| incident_severity | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| assistance_type | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| incident_outcome | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| assistance_notes | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| location_trail | Json? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| latitude | Float | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| longitude | Float | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| accuracy_m | Float | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| captured_at | DateTime | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| captured_at_device_raw | DateTime? | sim | — | S1.P1 (SUG-001): valor original do aparelho, para perícia e correlação com o SAMU. | A DEFINIR | schema.prisma |
| clock_skew_s | Int? | sim | — | S1.P1: desvio de relógio em segundos (positivo = aparelho adiantado). | A DEFINIR | schema.prisma |
| audio_url | String? | sim | — | S1.P2 (SUG-002): caminho da API autenticada (`/panic-events/:id/audio`), nunca URL pública. | sim (candidato) | schema.prisma |
| audio_filename | String? | sim | — | S1.P2: nome do arquivo no diretório de áudio; só o backend lê. | sim (candidato) | schema.prisma |
| audio_duration_s | Int | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| address_street | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| address_neighborhood | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| address_city | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| address_state | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| trigger_latitude | Float? | sim | — | S2.P4 (SUG-031): origem do acionamento, gravada na criacao e NUNCA atualizada. Os campos de topo (latitude, longitude, capturedAt, address*) sao a posicao corrente. | sim (candidato) | schema.prisma |
| trigger_longitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| trigger_accuracy_m | Float? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| trigger_captured_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| trigger_address_street | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| trigger_address_neighborhood | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| trigger_address_city | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| trigger_address_state | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| user → User | A DEFINIR | ver `@relation` no schema |
| triggeredBy → User? | A DEFINIR | ver `@relation` no schema |
| device → Device? | A DEFINIR | ver `@relation` no schema |
| notificationLogs → PanicNotificationLog[] | A DEFINIR | ver `@relation` no schema |
| readReceipts → PanicEventReadReceipt[] | A DEFINIR | ver `@relation` no schema |
| acknowledgements → PanicEventAcknowledge[] | A DEFINIR | ver `@relation` no schema |
| contactAttempts → PanicEventContactAttempt[] | A DEFINIR | ver `@relation` no schema |
| escalationLogs → PanicEscalationLog[] | A DEFINIR | ver `@relation` no schema |
| roomParticipants → PanicEventParticipant[] | A DEFINIR | ver `@relation` no schema |
| roomMessages → PanicEventRoomMessage[] | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
