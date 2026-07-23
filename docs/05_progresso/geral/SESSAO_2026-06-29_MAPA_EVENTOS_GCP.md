# Sessao 2026-06-29 — Mapa eventos ao vivo, APK vc44 e chave GCP

**Ultima atualizacao:** 29/06/26 16:22 (America/Sao_Paulo)

---

## Sumario executivo

Sessao focada em sincronizar git, entregar APK vc44 (fila offline 8.2.d), corrigir crash do mapa em **Eventos ao Vivo** e diagnosticar bloqueio da chave Google Maps no projeto **vitaguard-franca**. O codigo do mapa foi corrigido e publicado; o mapa em producao permanece bloqueado por **`ApiTargetBlockedMapError`** ate ajuste no GCP.

---

## Entregas do dia

| Item | Status | Evidencia |
|------|--------|-----------|
| Sync git local/remoto (rebase) | ✅ | `main` alinhado com `origin/main` |
| APK VitaGuard vc44 | ✅ | `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc44_29-06-26_14-25.apk` |
| Fix crash polyline (`setAt`) | ✅ | commits `78ab51c`, `775d2b8` |
| Diagnostico auth Maps (`gm_authFailure`) | ✅ | commit `4b5541f` |
| Deploy frontend producao | ✅ parcial | Bundle novo em `panico.franca.sp.gov.br` |
| Mapa operacional em producao | ❌ bloqueado | `ApiTargetBlockedMapError` no F12 |

---

## Commits relevantes (29/06)

| Hash | Mensagem |
|------|----------|
| `78ab51c` | validar trilhas gps no mapa eventos ao vivo |
| `775d2b8` | polylines nativas no mapa eventos ao vivo |
| `4b5541f` | diagnostico de falha auth google maps |

---

## Problemas e diagnostico

### 1. Crash `setAt` no PolylineF (resolvido em codigo)

- **Causa:** trilhas de estacoes (`positionTrail`) sem validacao antes do `PolylineF`.
- **Correcao:** `toGoogleMapsPath` + polylines nativas via `use-map-polylines.ts`.

### 2. Tela cinza "Oops" / mensagem "Google Maps recusou a chave" (pendente GCP)

- **Erro F12:** `ApiTargetBlockedMapError`
- **Causa:** Browser Key Firebase (`…loS4`) com restricao de API que **nao inclui Maps JavaScript API**.
- **Nao e:** bug de polyline, referrer errado no codigo, ou uso da chave Roads no frontend (build confirmado com Browser Key correta).
- **Doc:** [GCP_VITAGUARD_FRANCA_CHAVES.md](../infra/GCP_VITAGUARD_FRANCA_CHAVES.md)

---

## Plano para amanha (prioridade)

### P0 — Desbloquear mapa em producao (~15 min GCP + rebuild se trocar chave)

1. [ ] GCP **vitaguard-franca** → [Maps JavaScript API](https://console.cloud.google.com/apis/library/maps-backend.googleapis.com?project=vitaguard-franca) **Ativada**
2. [ ] [Credenciais](https://console.cloud.google.com/apis/credentials?project=vitaguard-franca) → editar Browser Key `…loS4` **ou** criar chave dedicada `Maps Web Panico`
3. [ ] Em **Restricoes de API** → incluir **Maps JavaScript API**
4. [ ] Em **Referenciadores HTTP** → `https://panico.franca.sp.gov.br/*`
5. [ ] Se trocar chave no `.env` do servidor → `docker compose build --no-cache frontend && docker compose up -d frontend`
6. [ ] QA `/admin/eventos`: mapa carrega, estacoes movel/fixas, trilhas SSE, sem erro no F12

**Teste rapido GCP:** temporariamente "Nao restringir chave" na API → se mapa carregar, confirmar que falta so incluir Maps JavaScript API na lista.

### P1 — Fechar deploy 8.2.c–h no servidor (se ainda pendente)

1. [ ] `git pull origin main` no servidor `172.21.31.167`
2. [ ] `bash scripts/deploy-fase8-estacoes.sh` (migrate + backend + frontend)
3. [ ] Conferir `.env`: `VITE_GOOGLE_MAPS_API_KEY` (Browser) e `GOOGLE_MAPS_API_KEY` (Roads)
4. [ ] Distribuir APK vc44 para teste de fila offline em campo

### P2 — QA pos-mapa

1. [ ] Rastreio GPS estacao movel + trilha no mapa ao vivo
2. [ ] Snap to Roads (se habilitado em `/admin/config`)
3. [ ] SSE estacoes com fallback polling 15s

---

## Decisoes

- Centralizar chaves no projeto **vitaguard-franca** (`838125757351`).
- Separar chaves: `VITE_*` = Browser/Maps JS; `GOOGLE_MAPS_API_KEY` = Roads/backend.
- Preferir chave dedicada **Maps Web Panico** em vez de misturar restricoes Firebase + Maps na mesma Browser Key.

---

## Referencias

- [Refinamentos gerais Jun26](Refinamentos%20gerais%20Jun26.md)
- [GCP vitaguard-franca chaves](../infra/GCP_VITAGUARD_FRANCA_CHAVES.md)
- [Plano rastreio GPS 8.2](PLANO_RASTREIO_GPS_ESTACOES_2026-06-26.md)
