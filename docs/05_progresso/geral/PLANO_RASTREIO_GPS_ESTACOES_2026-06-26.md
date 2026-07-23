# Plano — Rastreio GPS estacoes moveis (Fase 8.2)

> **Origem:** refinamentos operacionais pos-QA vc41 (Bulanca SAMU / SAMU).  
> **Status:** planejamento — nao iniciado em codigo.

---

## Objetivos

1. Cadastrar **posicao de base** (garagem + base operacional) por estacao movel.
2. **Otimizar** captura/gravacao (movimento, acuracia, background, fila offline).
3. **Tempo real** no painel (SSE de estacoes, substituindo polling exclusivo).
4. **Metricas operacionais:** saida/retorno de base e **tempo de atendimento** (parada qualificada).
5. **Estabilidade:** corrigir fechamentos e pausas erraticas do APK em modo rastreio.

---

## Diagnostico — problemas atuais (vc41)

| Sintoma | Causa provavel no codigo atual |
|---------|--------------------------------|
| App **fecha** com tela bloqueada / app minimizado | Sem **Foreground Service** dedicado; Android encerra processo JS |
| Rastreio **pausa** sozinho | `setInterval` para em background; estado `tracking` so em memoria (reinicio = pausado) |
| Erro de GPS/rede | `setTracking(false)` quando permissao negada; erros intermitentes interrompem ciclo |
| Permissao insuficiente | So `requestForegroundPermissionsAsync` — sem background location |
| Ponto perdido | Sem fila offline; falha HTTP descarta amostra |

**Referencia atual:** `apps/mobile/app/(station-tracker)/index.tsx` — timer 30s, foreground only.

---

## Configuracoes globais — secao Web "Rastreio por GPS"

Extensao de `app-settings.json` + card em `/admin/config` (mesmo padrao de escalonamento).

| Campo | Default sugerido | Uso |
|-------|------------------|-----|
| `gpsTrackingEnabled` | `true` | Master switch |
| `gpsSendIntervalSeconds` | `30` | Intervalo de amostragem (mobile) |
| `gpsMinDistanceMeters` | `15` | Ignora ponto se distancia ao ultimo aceito < N m |
| `gpsMaxAccuracyMeters` | `80` | Rejeita se `accuracyM` > N (ou ausente + flag estrita) |
| `gpsGeofenceRadiusMeters` | `120` | Raio para entrar/sair garagem e base operacional |
| `gpsStopMinDurationSeconds` | `120` | Parada minima para caracterizar **atendimento** |
| `gpsStopMaxSpeedKmh` | `8` | Velocidade maxima considerada "parado" (opcional) |
| `gpsOfflineQueueMaxItems` | `200` | Limite fila local no APK |
| `gpsBackgroundTrackingEnabled` | `true` | Exige FGS + permissao background |

Endpoint publico para mobile (autenticado): `GET /stations/tracking-config` — retorna merge de defaults + arquivo admin.

---

## 1. Bases da unidade movel (garagem + operacional)

### Modelo (Prisma)

Campos em `Station` (somente `MOBILE`):

| Campo | Tipo | Descricao |
|-------|------|-----------|
| `garageLatitude` | Float? | Garagem / ponto de saida |
| `garageLongitude` | Float? | |
| `operationalLatitude` | Float? | Base operacional (QRV, posto avancado fixo do dia) |
| `operationalLongitude` | Float? | |

### Admin Web

- Em `/admin/estacoes`, aba **Bases** com dois pickers de mapa (reutilizar `station-map-picker`).
- Validacao: coordenadas opcionais, mas metricas de percurso exigem ao menos garagem cadastrada.

---

## 2. Algoritmo otimizado de registro

### Fluxo mobile (captura)

```mermaid
flowchart TD
  A[FGS ativo + tracking ON] --> B[Ler GPS]
  B --> C{accuracyM <= max?}
  C -->|nao| D[Descarta + log local]
  C -->|sim| E{distancia >= min?}
  E -->|nao| D
  E -->|sim| F{Rede OK?}
  F -->|sim| G[POST /stations/me/position]
  F -->|nao| H[Enfileira AsyncStorage]
  G --> I[Atualiza ultimo ponto aceito]
  H --> I
```

### Validacao server-side (defesa)

Em `persistPosition`:

- Rejeitar `accuracyM > gpsMaxAccuracyMeters` (config).
- Opcional: rejeitar se distancia ao ultimo ponto < `gpsMinDistanceMeters` (evita bypass do app).

### Background

- `expo-task-manager` + `Location.startLocationUpdatesAsync` com `foregroundService` (Android).
- Notificacao persistente: *"Rastreando {nome estacao}"*.
- Permissoes: `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION` (Android 10+).
- Persistir `trackingActive` + `stationId` em AsyncStorage; restaurar ao boot.

### Fila offline

- Tabela local: `{ latitude, longitude, accuracyM, capturedAt, attempts }[]`.
- Drain: ao voltar rede / AppState `active` / apos cada envio OK.
- POST em lote futuro (opcional): `POST /stations/me/positions/batch`.

### Tempo real no painel

- **SSE** `GET /stations/stream` (mesmo padrao de `panic-events/stream`) — emite ao `persistPosition`.
- Web: manter polling 15s como **fallback** se SSE cair.
- Nome "WebSocket" no pedido operacional → implementar via **SSE** (ja usado no projeto).

---

## 3. Saida / retorno de garagem e base operacional

### Maquina de estados (por estacao)

| Estado | Condicao |
|--------|----------|
| `IN_GARAGE` | Dentro geocerca garagem |
| `OUTBOUND` | Saiu garagem, ainda nao entrou base operacional |
| `AT_OPERATIONAL_BASE` | Dentro geocerca base operacional |
| `ON_MISSION` | Fora de ambas geocercas |
| `RETURNING` | Reentrando garagem apos missao (opcional) |

Transicoes gravadas em **`StationGeofenceEvent`**:

| Campo | Exemplo |
|-------|---------|
| `stationId` | uuid |
| `kind` | `EXIT_GARAGE` · `ENTER_GARAGE` · `EXIT_OPERATIONAL` · `ENTER_OPERATIONAL` |
| `latitude`, `longitude` | ponto da transicao |
| `occurredAt` | timestamp |

### Metricas derivadas (`StationTrip`)

| Campo | Calculo |
|-------|---------|
| `startedAt` | `EXIT_GARAGE` |
| `endedAt` | `ENTER_GARAGE` |
| `distanceMeters` | Soma haversine dos pontos aceitos no intervalo |
| `durationSeconds` | `endedAt - startedAt` |

Processamento: worker backend apos cada ponto aceito (leve) ou job batch noturno.

---

## 4. Tempo de atendimento (parada qualificada)

### Algoritmo

1. Ordenar pontos aceitos por `capturedAt`.
2. Agrupar clusters onde distancia entre pontos consecutivos < `gpsMinDistanceMeters` (ou raio 30 m).
3. Se duracao do cluster >= `gpsStopMinDurationSeconds` → **`StationServiceStop`**:
   - `startedAt`, `endedAt`, `latitude`, `longitude` (centroide)
   - `durationSeconds`
   - `stationId`, opcional `tripId`

### Admin / relatorios (fase posterior)

- Listagem por estacao / periodo: tempo parado, endereco reverso (opcional).
- Export CSV para indicadores SAMU.

---

## Fases de implementacao

| Fase | Escopo | Prioridade |
|------|--------|------------|
| **8.2.a** | Hotfix estabilidade: FGS + background location + estado persistente + notificacao | **P0** |
| **8.2.b** | Config admin "Rastreio por GPS" + endpoint config mobile | P1 |
| **8.2.c** | Filtros movimento + acuracia (client + server) | P1 |
| **8.2.d** | Fila offline + drain | P1 |
| **8.2.e** | Bases garagem/operacional (CRUD admin) | P2 |
| **8.2.f** | SSE estacoes + fallback polling | P2 |
| **8.2.g** | Geofence events + trips | P2 |
| **8.2.h** | Service stops (atendimento) | P3 |
| **8.2.i** | Relatorios Web | P3 |

---

## Checklist 8.2.a (proximo passo imediato)

- [x] Plugin/config `expo-location` com `isAndroidBackgroundLocationEnabled`
  <!-- glpi: plan_start="2026-06-18 07:45:00" plan_end="2026-06-18 08:00:00" real_start="2026-06-18 07:45:00" real_end="2026-06-18 08:00:00" temporal_source="correlated" -->
- [x] Task `station-tracking-task` (expo-task-manager + `STATION-GPS-TRACKING-TASK`)
  <!-- glpi: plan_start="2026-06-26 07:45:00" plan_end="2026-06-26 08:00:00" real_start="2026-06-26 07:45:00" real_end="2026-06-26 08:00:00" temporal_source="correlated" -->
- [x] Foreground service Android + notificacao ongoing
  <!-- glpi: plan_start="2026-06-26 08:00:00" plan_end="2026-06-26 08:15:00" real_start="2026-06-26 08:00:00" real_end="2026-06-26 08:15:00" temporal_source="correlated" -->
- [x] Persistir `trackingActive` em AsyncStorage (`@station_tracking_state`)
  <!-- glpi: plan_start="2026-06-26 08:15:00" plan_end="2026-07-04 08:00:00" real_start="2026-06-26 08:15:00" real_end="2026-07-04 08:00:00" temporal_source="interpolated" -->
- [x] Restaurar rastreio apos kill/reboot do app (`reconcileStationTracking`)
  <!-- glpi: plan_start="2026-07-04 08:00:00" plan_end="2026-07-04 08:15:00" real_start="2026-07-04 08:00:00" real_end="2026-07-04 08:15:00" temporal_source="correlated" -->
- [ ] QA: 30 min com tela bloqueada — sem fechar, sem pausar
  <!-- glpi: plan_start="2026-07-04 08:15:00" plan_end="2026-07-04 11:57:50" real_start="2026-07-04 08:15:00" real_end="2026-07-04 11:57:50" temporal_source="interpolated" -->
- [ ] APK vc42+ (build pendente)
  <!-- glpi: plan_start="2026-07-04 11:57:50" plan_end="2026-07-04 15:40:40" real_start="2026-07-04 11:57:50" real_end="2026-07-04 15:40:40" temporal_source="interpolated" -->

---

## Arquivos impactados (estimativa)

| Area | Arquivos |
|------|----------|
| Backend | `schema.prisma`, `stations.service.ts`, `app-settings.types.ts`, novo `stations-stream` |
| Web | `admin/config.tsx`, `admin-stations-page.tsx`, `events-map-page.tsx` |
| Mobile | `(station-tracker)/index.tsx`, novo `station-tracking-task.ts`, `app.config.js`, plugins Android |

---

## Referencias

- [Refinamentos gerais Jun26.md](./Refinamentos%20gerais%20Jun26.md) — secao P4
- [SESSAO_2026-06-25_FASE_8_1_ESTACOES.md](./SESSAO_2026-06-25_FASE_8_1_ESTACOES.md)
- Codigo atual rastreador: `apps/mobile/app/(station-tracker)/index.tsx`
