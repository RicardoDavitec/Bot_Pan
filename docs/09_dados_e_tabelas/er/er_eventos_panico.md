---
id: GUI-113
tipo: guia
titulo: "ER modulo eventos_panico"
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
codigo: F1.S91.P2
---

# ER — módulo `eventos_panico`

Gerado a partir de `apps/backend/prisma/schema.prisma` (F1.S91). Diagrama completo único: [er_gerado.md](./er_gerado.md).

```mermaid
erDiagram
  "PanicEvent" {
    String id PK
    String public_code "nullable"
    String user_id
    String triggered_by_user_id "nullable"
    UserRole triggered_by_role "nullable"
    String device_id "nullable"
    DateTime created_at
    Int sub_event
    String status
    DateTime room_opened_at "nullable"
    String room_opened_by_user_id "nullable"
    DateTime acknowledged_at "nullable"
    String acknowledged_by_id "nullable"
    DateTime first_viewed_at "nullable"
    String first_viewed_by_id "nullable"
    DateTime closed_at "nullable"
    String closed_by_id "nullable"
    OperatorCloseReason close_reason "nullable"
  }
  "PanicEventParticipant" {
    String id PK
    String panic_event_id
    String user_id
    String role
    DateTime created_at
  }
  "PanicEventRoomMessage" {
    String id PK
    String panic_event_id
    String author_user_id "nullable"
    String author_role
    String author_name
    String body
    String channel
    String pair_low_user_id "nullable"
    String pair_high_user_id "nullable"
    String samu_message_id "nullable"
    DateTime created_at
  }
  "PanicEventReadReceipt" {
    String id PK
    String panic_event_id
    String contact_user_id
    DateTime read_at
  }
  "PanicEventAcknowledge" {
    String id PK
    String panic_event_id
    String contact_user_id
    DateTime acknowledged_at
    String status
    Int response_time_s "nullable"
    DateTime created_at
  }
  "PanicNotificationLog" {
    String id PK
    String panic_event_id
    String target_token
    String target_user_id "nullable"
    String target_contact_id "nullable"
    String platform "nullable"
    String attempt_type "nullable"
    String expo_ticket_id "nullable"
    String receipt_status "nullable"
    Json receipt_details "nullable"
    DateTime receipt_checked_at "nullable"
    Boolean success
    String error "nullable"
    DateTime created_at
  }
  "PanicEscalationLog" {
    String id PK
    String panic_event_id
    String event_type
    String channel
    String stage
    String target_contact_id "nullable"
    String target_phone "nullable"
    Int sla_seconds
    DateTime scheduled_for
    DateTime executed_at "nullable"
    String status
    Json details "nullable"
    String error "nullable"
    DateTime created_at
  }
  "PanicEventContactAttempt" {
    String id PK
    String panic_event_id
    String operator_id
    String target_user_id
    String target_role
    String channel
    ContactAttemptOutcome outcome
    String note "nullable"
    DateTime created_at
  }
  "PanicCodeCounter" {
    String prefix
    Int seq
    DateTime updated_at
  }
  "LiveEventOutbox" {
    BigInt id PK
    String origin
    Json payload
    DateTime created_at
  }
  "PanicEvent" }o--|| "User" : "user"
  "PanicEvent" }o--|| "User" : "triggeredBy"
  "PanicEvent" }o--o{ "PanicNotificationLog" : "notificationLogs"
  "PanicEvent" }o--o{ "PanicEventReadReceipt" : "readReceipts"
  "PanicEvent" }o--o{ "PanicEventAcknowledge" : "acknowledgements"
  "PanicEvent" }o--o{ "PanicEventContactAttempt" : "contactAttempts"
  "PanicEvent" }o--o{ "PanicEscalationLog" : "escalationLogs"
  "PanicEvent" }o--o{ "PanicEventParticipant" : "roomParticipants"
  "PanicEvent" }o--o{ "PanicEventRoomMessage" : "roomMessages"
  "PanicEventParticipant" }o--|| "PanicEvent" : "panicEvent"
  "PanicEventParticipant" }o--|| "User" : "user"
  "PanicEventRoomMessage" }o--|| "PanicEvent" : "panicEvent"
  "PanicEventRoomMessage" }o--|| "User" : "author"
  "PanicEventReadReceipt" }o--|| "PanicEvent" : "panicEvent"
  "PanicEventAcknowledge" }o--|| "PanicEvent" : "panicEvent"
  "PanicNotificationLog" }o--|| "PanicEvent" : "panicEvent"
  "PanicEscalationLog" }o--|| "PanicEvent" : "panicEvent"
  "PanicEventContactAttempt" }o--|| "PanicEvent" : "panicEvent"
```
