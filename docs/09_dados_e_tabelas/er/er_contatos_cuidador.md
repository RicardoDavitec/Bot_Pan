---
id: GUI-111
tipo: guia
titulo: "ER modulo contatos_cuidador"
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
codigo: F1.S91.P2
---

# ER — módulo `contatos_cuidador`

Gerado a partir de `apps/backend/prisma/schema.prisma` (F1.S91). Diagrama completo único: [er_gerado.md](./er_gerado.md).

```mermaid
erDiagram
  "EmergencyContact" {
    String id PK
    String user_id
    String contact_user_id
    ContactLinkStatus status
    String display_name "nullable"
    Boolean voice_alert_opt_in
    DateTime invited_at
    DateTime accepted_at "nullable"
    DateTime ended_at "nullable"
    ContactLinkEndedBy ended_by "nullable"
    String end_reason "nullable"
    DateTime created_at
  }
  "ContactInvite" {
    String id PK
    String owner_user_id
    String name
    String phone
    String email "nullable"
    String cpf "nullable"
    String display_name "nullable"
    String code
    DateTime expires_at
    DateTime consumed_at "nullable"
    String link_id "nullable"
    DateTime created_at
  }
  "ContactSearchLog" {
    String id PK
    String owner_user_id
    String query
    Int result_count
    String source
    DateTime created_at
  }
  "CaregiverProfile" {
    String id PK
    String user_id
    String notes "nullable"
    DateTime created_at
    DateTime updated_at
  }
  "CaregiverHealthUser" {
    String id PK
    String caregiver_profile_id
    String health_user_id
    DateTime created_at
  }
  "CaregiverScheduleSlot" {
    String id PK
    String caregiver_profile_id
    String health_user_id "nullable"
    Int day_of_week
    CaregiverWorkPeriod period
    Int start_minutes
    Int end_minutes
    Boolean is_overnight
  }
  "CaregiverHireRequest" {
    String id PK
    String titular_user_id
    String caregiver_user_id
    String requested_by_user_id
    Int day_of_week
    Int start_minutes
    Int end_minutes
    CaregiverHireStatus status
    DateTime created_at
    DateTime responded_at "nullable"
  }
  "CaregiverDirectMessage" {
    String id PK
    String titular_user_id
    String caregiver_user_id
    String author_user_id
    String body
    DateTime created_at
  }
  "EmergencyContact" }o--|| "User" : "user"
  "EmergencyContact" }o--|| "User" : "contactUser"
  "EmergencyContact" }o--|| "ContactInvite" : "invite"
  "ContactInvite" }o--|| "User" : "owner"
  "ContactInvite" }o--|| "EmergencyContact" : "link"
  "ContactSearchLog" }o--|| "User" : "owner"
  "CaregiverProfile" }o--|| "User" : "user"
  "CaregiverProfile" }o--o{ "CaregiverScheduleSlot" : "schedules"
  "CaregiverProfile" }o--o{ "CaregiverHealthUser" : "healthUsers"
  "CaregiverHealthUser" }o--|| "CaregiverProfile" : "caregiverProfile"
  "CaregiverHealthUser" }o--|| "User" : "healthUser"
  "CaregiverScheduleSlot" }o--|| "CaregiverProfile" : "caregiverProfile"
  "CaregiverScheduleSlot" }o--|| "User" : "healthUser"
  "CaregiverHireRequest" }o--|| "User" : "titular"
  "CaregiverHireRequest" }o--|| "User" : "caregiver"
  "CaregiverDirectMessage" }o--|| "User" : "titular"
  "CaregiverDirectMessage" }o--|| "User" : "caregiver"
  "CaregiverDirectMessage" }o--|| "User" : "author"
```
