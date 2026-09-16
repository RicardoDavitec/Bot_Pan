# Diagrama GPS → match → road_path → overlay (Bot_Pan)

```mermaid
flowchart TD
  apk[APK_POST_position] --> persist[persistPosition]
  persist --> match[OSRM_match_janela_8]
  match -->|ok| roadPath[road_path_JSONB]
  match -->|falha| nearest[nearest_mais_cache]
  nearest --> routeFb[route_fallback]
  routeFb --> guard[guarda_desvio_2_4x]
  guard --> db[(StationPosition)]
  db --> getMap[GET_stations_map_SSE]
  getMap --> flatten[flattenTrackPath]
  flatten --> mapUI[Eventos_ao_Vivo]
```

Rollback: `SNAP_BACKEND=raw`. OSRM dono = SAMU (`samu-osrm`).
