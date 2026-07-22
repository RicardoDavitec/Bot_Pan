# Sessao 26/06/2026 — Rastreio GPS estacoes moveis (Fase 8.2)

## Sumario executivo

Sessao focada em **operacao e evolucao do rastreio movel** (Bulanca SAMU / SAMU). Diagnosticado vinculo `trackerUserId` OK via API; vc40/vc41 sem modulo rastreador completo. Entregue **8.2.a**: rastreio GPS em background com Foreground Service, task headless, estado persistente e APK **vc42**. Plano completo 8.2.b–h documentado. **Sem alteracao** de backend, web ou PostgreSQL — deploy servidor **nao necessario** nesta sessao.

## Commits publicados (main)

| Commit | Descricao |
|--------|-----------|
| `39fd60d` | feat(mobile): rastreio gps background fase 8.2.a vc42 |

## Entregas

### Mobile (8.2.a)
- Modulo `lib/station-tracking/` — task `STATION-GPS-TRACKING-TASK`, FGS, envio a cada 30s
- Permissoes background + `FOREGROUND_SERVICE_LOCATION`
- Persistencia `@station_tracking_state` + `reconcileStationTracking` apos kill
- Atalho **Abrir rastreador GPS** no Perfil quando `stations/me` OK
- `versionCode` 42

### Documentacao
- [PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md) — fases 8.2.a–h
- [Refinamentos gerais Jun26.md](./Refinamentos%20gerais%20Jun26.md) — secao P4

### APK local (fora do git)
- `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc42_26-06-26_15-13.apk`

## Problemas registrados

| Problema | Status |
|----------|--------|
| Login caia em perfil normal (vc40) | Resolvido — vc41+ com `(station-tracker)` |
| App pausava/fechava em rastreio | Mitigacao 8.2.a em vc42 — **QA 30 min pendente** |
| curl `/stations/me` 401 inicial | Token invalido no teste; API OK apos login correto |
| Deploy servidor 8.1 | Ainda pendente (SSH ECONNRESET historico) |

## Decisoes

- 8.2.a e **somente mobile** — servidor inalterado
- Tempo real estacoes no painel: **SSE** (nao WebSocket) na fase 8.2.f
- Proxima fase: **8.2.b** config admin "Rastreio por GPS"

## Validacao pendente

- [ ] Instalar **vc42** no aparelho rastreador
  <!-- glpi: plan_start="2026-06-26 08:00:00" plan_end="2026-06-29 08:00:00" real_start="2026-06-26 08:00:00" real_end="2026-06-29 08:00:00" temporal_source="interpolated" -->
- [ ] QA **30 min** tela bloqueada — notificacao FGS ativa, mapa ao vivo atualizando
  <!-- glpi: plan_start="2026-06-29 08:00:00" plan_end="2026-06-29 08:15:00" real_start="2026-06-29 08:00:00" real_end="2026-06-29 08:15:00" temporal_source="correlated" -->
- [ ] Deploy servidor + QA **8.1.f** (independente do 8.2)
  <!-- glpi: plan_start="2026-06-29 08:15:00" plan_end="2026-06-29 08:30:00" real_start="2026-06-29 08:15:00" real_end="2026-06-29 08:30:00" temporal_source="correlated" -->

## Proximo passo

1. QA campo vc42 (Bulanca SAMU)
2. **8.2.b** — variaveis editaveis no painel Web (`gpsMinDistanceMeters`, `gpsMaxAccuracyMeters`, etc.)

## Referencias

- [Plano rastreio GPS 8.2](./PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md)
- [Refinamentos gerais Jun26](./Refinamentos%20gerais%20Jun26.md)
