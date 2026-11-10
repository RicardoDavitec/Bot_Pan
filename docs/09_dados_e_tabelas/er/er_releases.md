---
id: GUI-114
tipo: guia
titulo: "ER modulo releases"
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
codigo: F1.S91.P2
---

# ER — módulo `releases`

Gerado a partir de `apps/backend/prisma/schema.prisma` (F1.S91). Diagrama completo único: [er_gerado.md](./er_gerado.md).

```mermaid
erDiagram
  "AppRelease" {
    String id PK
    String platform
    String variant
    String artifact_kind
    String format
    String store_target "nullable"
    String version
    Int build_number
    String file_name
    String storage_key
    Int file_size
    String sha256
    String release_notes "nullable"
    String store_upload_status "nullable"
    UserRole audience_roles "nullable"
    Boolean audience_contacts
    Boolean published
    DateTime published_at "nullable"
  }
  "AppReleaseDownload" {
    String id PK
    String release_id
    String user_id
    String variant
    String version
    Int build_number
    String channel
    String ip "nullable"
    String user_agent "nullable"
    DateTime created_at
  }
  "AppRelease" }o--|| "User" : "uploadedBy"
  "AppRelease" }o--o{ "AppReleaseDownload" : "downloads"
  "AppReleaseDownload" }o--|| "AppRelease" : "release"
  "AppReleaseDownload" }o--|| "User" : "user"
```
