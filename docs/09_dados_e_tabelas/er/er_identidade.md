---
id: GUI-110
tipo: guia
titulo: "ER modulo identidade"
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
codigo: F1.S91.P2
---

# ER — módulo `identidade`

Gerado a partir de `apps/backend/prisma/schema.prisma` (F1.S91). Diagrama completo único: [er_gerado.md](./er_gerado.md).

```mermaid
erDiagram
  "User" {
    String id PK
    String name
    String email "nullable"
    String cpf "nullable"
    String password_hash
    DateTime password_changed_at
    Boolean must_change_password
    UserRole role
    UserService service "nullable"
    Boolean contact
    AccountStatus account_status
    String approved_by_id "nullable"
    DateTime approved_at "nullable"
    String rejected_reason "nullable"
    String consent_version "nullable"
    DateTime consent_at "nullable"
    String consent_ip "nullable"
    String audio_consent_version "nullable"
  }
  "Device" {
    String id PK
    String user_id
    String device_identifier
    String platform
    String app_version "nullable"
    String device_name "nullable"
    Boolean active
    String audio_permission_status "nullable"
    String location_permission_status "nullable"
    Boolean camouflage_enabled
    Boolean panic_mode_enabled
    Boolean health_mode_enabled
    String health_risk_profile "nullable"
    DateTime last_seen_at "nullable"
    DateTime last_config_sync_at "nullable"
    String signin_token_hash "nullable"
    DateTime signin_token_expires_at "nullable"
    DateTime created_at
  }
  "RefreshToken" {
    String id PK
    String user_id
    String token_hash
    DateTime expires_at
    DateTime created_at
  }
  "VerificationCode" {
    String id PK
    VerificationPurpose purpose
    String user_id
    String code_hash
    DateTime expires_at
    Int attempts
    DateTime consumed_at "nullable"
    DateTime created_at
  }
  "DeviceToken" {
    String id PK
    String user_id
    String device_id "nullable"
    String platform
    String token
    DateTime created_at
    DateTime updated_at
  }
  "WebPushSubscription" {
    String id PK
    String user_id
    String endpoint
    String p256dh
    String auth
    String user_agent "nullable"
    DateTime created_at
    DateTime updated_at
  }
  "AppSetting" {
    String key
    Json value
    DateTime updated_at
    String updated_by_id "nullable"
  }
  "UserPanelPreference" {
    String user_id
    Boolean alarm_sound_enabled
    Boolean alarm_visual_enabled
    DateTime updated_at
  }
  "ServiceClient" {
    String id PK
    String client_id
    String secret_hash
    String scopes "nullable"
    Boolean active
    DateTime created_at
    DateTime updated_at
  }
  "AuditLog" {
    String id PK
    String user_id
    String action
    String entity_type
    String entity_id "nullable"
    Json metadata "nullable"
    String ip "nullable"
    String user_agent "nullable"
    String request_id "nullable"
    DateTime created_at
  }
  "User" }o--|| "User" : "approvedBy"
  "User" }o--o{ "User" : "approvedUsers"
  "User" }o--o{ "Device" : "devices"
  "User" }o--o{ "RefreshToken" : "refreshTokens"
  "User" }o--o{ "AuditLog" : "auditLogs"
  "User" }o--o{ "DeviceToken" : "deviceTokens"
  "User" }o--o{ "WebPushSubscription" : "webPushSubscriptions"
  "User" }o--o{ "VerificationCode" : "verificationCodes"
  "Device" }o--|| "User" : "user"
  "Device" }o--o{ "DeviceToken" : "deviceTokens"
  "RefreshToken" }o--|| "User" : "user"
  "VerificationCode" }o--|| "User" : "user"
  "DeviceToken" }o--|| "User" : "user"
  "DeviceToken" }o--|| "Device" : "device"
  "WebPushSubscription" }o--|| "User" : "user"
  "AuditLog" }o--|| "User" : "user"
```
