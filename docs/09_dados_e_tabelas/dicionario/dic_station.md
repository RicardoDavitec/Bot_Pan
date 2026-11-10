---
id: DIC-027
tipo: dicionario_dados
titulo: "Dicionario de dados – Station"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# Station

## Finalidade
Tabela Prisma `Station` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| name | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| kind | StationKind | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| service | StationService | não | — | S4.P4 (SUG-017): enum proprio (inclui ADMINISTRATIVE); impede "panic"/"Panic" no banco. | A DEFINIR | schema.prisma |
| description | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| contact_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| contact_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| contact_email | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| schedule_notes | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| latitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| longitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| accuracy_m | Float? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| garage_latitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| garage_longitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| operational_latitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| operational_longitude | Float? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| mobility_state | StationMobilityState? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| active | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| tracker_user_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| last_position_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| vehicle_patrimony | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| vehicle_model | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| vehicle_year | Int? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| vehicle_plate | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| mobile_unit_type | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| service_area_notes | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| available_resources | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| driver_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| driver_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| doctor_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| doctor_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| nurse_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| nurse_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| officer_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| officer_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| partner_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| partner_phone | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| tracker_avl_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| tracker_avl_imei | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| tracker_avl_model | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| avl_telemetry_snapshot | Json? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| avl_last_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| trackerUser → User? | A DEFINIR | ver `@relation` no schema |
| positions → StationPosition[] | A DEFINIR | ver `@relation` no schema |
| geofenceEvents → StationGeofenceEvent[] | A DEFINIR | ver `@relation` no schema |
| trips → StationTrip[] | A DEFINIR | ver `@relation` no schema |
| serviceStops → StationServiceStop[] | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
