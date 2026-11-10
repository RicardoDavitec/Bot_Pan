---
id: DIC-032
tipo: dicionario_dados
titulo: "Dicionario de dados – User"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# User

## Finalidade
Tabela Prisma `User` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| name | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| email | String? | sim | — | S3.P3: opcionais (unico quando presente; lower(email) unico). CPF exigido so do TITULAR (CHECK user_titular_cpf_ck); sem e-mail exige telefone (CHECK user_email_or_phone_ck). | sim (candidato) | schema.prisma |
| cpf | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| password_hash | String | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| password_changed_at | DateTime | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| must_change_password | Boolean | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| role | UserRole | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| service | UserService? | sim | — | Escopo de produto: obrigatório para TITULAR e OPERADOR, nulo nos demais (CHECK user_role_service_ck). | A DEFINIR | schema.prisma |
| contact | Boolean | não | — | Papel agregável: pode ser alvo ATIVO de EmergencyContact. CONTATO exige true (CHECK user_contato_contact_ck). | A DEFINIR | schema.prisma |
| account_status | AccountStatus | não | — | S3.P2: conta nasce PENDING; ACTIVE so por cadastro assistido de staff ou aprovacao (approvedById/approvedAt). | A DEFINIR | schema.prisma |
| approved_by_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| approved_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| rejected_reason | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| consent_version | String? | sim | — | S3.P4 (SUG-022): aceite dos termos (versao, quando, de onde) e marcos de retencao/anonimizacao (RIPD). | A DEFINIR | schema.prisma |
| consent_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| consent_ip | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| audio_consent_version | String? | sim | — | S4.P8 (RN-014): consentimento especifico para gravar audio no alerta (versionado e revogavel). | sim (candidato) | schema.prisma |
| audio_consent_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| audio_consent_ip | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| audio_consent_revoked_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| data_retention_until | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| anonymized_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| signup_justification | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| registration_source | RegistrationSource | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| room_tool_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| room_join_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| room_private_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| cep | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| street | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| number | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| complement | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| neighborhood | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| city | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| state | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| sigs_matricula | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| sigs_cadastro_imported_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| sigs_search_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| approvedBy → User? | A DEFINIR | ver `@relation` no schema |
| approvedUsers → User[] | A DEFINIR | ver `@relation` no schema |
| emergencyContacts → EmergencyContact[] | A DEFINIR | ver `@relation` no schema |
| panicEvents → PanicEvent[] | A DEFINIR | ver `@relation` no schema |
| panicEventsTriggered → PanicEvent[] | A DEFINIR | ver `@relation` no schema |
| devices → Device[] | A DEFINIR | ver `@relation` no schema |
| receivedPanicAlerts → EmergencyContact[] | A DEFINIR | ver `@relation` no schema |
| refreshTokens → RefreshToken[] | A DEFINIR | ver `@relation` no schema |
| auditLogs → AuditLog[] | A DEFINIR | ver `@relation` no schema |
| uploadedAppReleases → AppRelease[] | A DEFINIR | ver `@relation` no schema |
| caregiverProfile → CaregiverProfile? | A DEFINIR | ver `@relation` no schema |
| caregiverHealthAssignments → CaregiverHealthUser[] | A DEFINIR | ver `@relation` no schema |
| caregiverScheduleSlots → CaregiverScheduleSlot[] | A DEFINIR | ver `@relation` no schema |
| hireRequestsAsTitular → CaregiverHireRequest[] | A DEFINIR | ver `@relation` no schema |
| hireRequestsAsCaregiver → CaregiverHireRequest[] | A DEFINIR | ver `@relation` no schema |
| directMessagesAsTitular → CaregiverDirectMessage[] | A DEFINIR | ver `@relation` no schema |
| directMessagesAsCaregiver → CaregiverDirectMessage[] | A DEFINIR | ver `@relation` no schema |
| directMessagesAsAuthor → CaregiverDirectMessage[] | A DEFINIR | ver `@relation` no schema |
| trackedStations → Station[] | A DEFINIR | ver `@relation` no schema |
| panicRoomParticipants → PanicEventParticipant[] | A DEFINIR | ver `@relation` no schema |
| panicRoomMessages → PanicEventRoomMessage[] | A DEFINIR | ver `@relation` no schema |
| deviceTokens → DeviceToken[] | A DEFINIR | ver `@relation` no schema |
| webPushSubscriptions → WebPushSubscription[] | A DEFINIR | ver `@relation` no schema |
| contactInvites → ContactInvite[] | A DEFINIR | ver `@relation` no schema |
| contactSearchLogs → ContactSearchLog[] | A DEFINIR | ver `@relation` no schema |
| verificationCodes → VerificationCode[] | A DEFINIR | ver `@relation` no schema |
| appReleaseDownloads → AppReleaseDownload[] | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
