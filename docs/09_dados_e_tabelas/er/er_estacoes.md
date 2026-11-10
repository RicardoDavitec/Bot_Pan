---
id: GUI-112
tipo: guia
titulo: "ER modulo estacoes"
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
codigo: F1.S91.P2
---

# ER — módulo `estacoes`

Gerado a partir de `apps/backend/prisma/schema.prisma` (F1.S91). Diagrama completo único: [er_gerado.md](./er_gerado.md).

```mermaid
erDiagram
  "Station" {
    String id PK
    String name
    StationKind kind
    StationService service
    String description "nullable"
    String contact_name "nullable"
    String contact_phone "nullable"
    String contact_email "nullable"
    String schedule_notes "nullable"
    Float latitude "nullable"
    Float longitude "nullable"
    Float accuracy_m "nullable"
    Float garage_latitude "nullable"
    Float garage_longitude "nullable"
    Float operational_latitude "nullable"
    Float operational_longitude "nullable"
    StationMobilityState mobility_state "nullable"
    Boolean active
  }
  "StationGeofenceEvent" {
    String id PK
    String station_id
    StationGeofenceKind kind
    Float latitude
    Float longitude
    DateTime occurred_at
    DateTime created_at
  }
  "StationTrip" {
    String id PK
    String station_id
    DateTime started_at
    DateTime ended_at "nullable"
    Float distance_meters "nullable"
    Int duration_seconds "nullable"
    DateTime created_at
    DateTime updated_at
  }
  "StationServiceStop" {
    String id PK
    String station_id
    String trip_id "nullable"
    DateTime started_at
    DateTime ended_at
    Float latitude
    Float longitude
    Int duration_seconds
    DateTime created_at
  }
  "StationPosition" {
    String id PK
    String station_id
    Float latitude
    Float longitude
    Float accuracy_m "nullable"
    String snap_source
    Json road_path "nullable"
    DateTime captured_at
    DateTime created_at
  }
  "Station" }o--|| "User" : "trackerUser"
  "Station" }o--o{ "StationPosition" : "positions"
  "Station" }o--o{ "StationGeofenceEvent" : "geofenceEvents"
  "Station" }o--o{ "StationTrip" : "trips"
  "Station" }o--o{ "StationServiceStop" : "serviceStops"
  "StationGeofenceEvent" }o--|| "Station" : "station"
  "StationTrip" }o--|| "Station" : "station"
  "StationTrip" }o--o{ "StationServiceStop" : "serviceStops"
  "StationServiceStop" }o--|| "Station" : "station"
  "StationServiceStop" }o--|| "StationTrip" : "trip"
  "StationPosition" }o--|| "Station" : "station"
```
