# GCP vitaguard-franca — chaves Google Maps

> Projeto principal: **vitaguard-franca** (`838125757351`). Maps JavaScript + (SAMU) Directions/Geocoding. **Não religar Roads API.**

## Variaveis no `.env` do servidor

| Variavel | Uso | Origem no GCP |
|----------|-----|----------------|
| `VITE_GOOGLE_MAPS_API_KEY` | Build frontend — Maps JavaScript API | Credenciais → Browser Key (Firebase) |
| `GOOGLE_MAPS_API_KEY` | Backend SAMU — Directions/Geocoding. Bot_Pan **não** usa esta chave para snap | Credenciais → chave servidor (IP / sem referrer HTTP) |
| `GOOGLE_ROADS_API_ENABLED` | Opt-in Snap to Roads. Default ausente/`false` | **Não definir `true`** — custo SKU Route Traveled |

## APIs no projeto (vitaguard-franca)

| API | Status desejado | Quem usa |
|-----|-----------------|----------|
| Maps JavaScript API | Ativada | Painel pânico + CRU (Browser Key) |
| Directions API (legado) | Ativada | Só SAMU (`maps/api/directions/json`) |
| Geocoding API | Ativada (ou Nominatim no SAMU) | TARM |
| **Roads API** | **Desativada** | Ninguém. Snap era o loop de faturamento do mapa ao vivo |

### Religar depois de desligar tudo no console

1. Ativar **Maps JavaScript API** → Browser Key com referrers `https://panico.franca.sp.gov.br/*` e `https://samu.franca.sp.gov.br/*`.
2. Ativar **Directions API (legado)** só se a CRU precisar de rota planejada: `https://console.cloud.google.com/apis/library/directions-backend.googleapis.com?project=vitaguard-franca`
3. Ativar **Geocoding API** só se o TARM não puder ficar no Nominatim.
4. **Não** ativar Roads. No admin Bot_Pan: Snap to Roads = Desligado. Sem `GOOGLE_ROADS_API_ENABLED=true` no `.env` do pânico.
5. Billing: alerta de orçamento; filtrar SKU `Roads - Route Traveled`.

Snap operacional: **OSRM local** (compartilhado com SAMU) na gravação GPS — ver `RUNBOOK_OSRM_SNAP.md` e `INTEGRACAO_OSRM_SAMU.md`. Mapa GET/SSE **não** chama OSRM nem Roads. Sem `GOOGLE_ROADS_API_ENABLED=true`.

## Chaves no APK (nao vao no `.env`)

- `apps/mobile/google-services.json` — Firebase Android (`AIzaSy...` embutida no JSON)
- Package: `br.gov.sp.franca.vitaguard`

> **Nunca** restringir a chave Android do Firebase por HTTP referrer (sites). O app nao envia referrer:
> Firebase Installations responde `API_KEY_HTTP_REFERRER_BLOCKED`, o aparelho ve `FIS_AUTH_ERROR`,
> nao obtem token de push e **nenhum contato recebe push** (incidente 01/07–15/10/2026, S2.P8).
> Restricao permitida: **Apps Android** (pacote + SHA-1 da upload key, da chave do WSL e do
> App Signing do Play) ou **Nenhuma**; restricao de API deve incluir Firebase Installations API e
> Firebase Cloud Messaging API. Conferir apos mexer em chaves:
> `POST https://firebaseinstallations.googleapis.com/v1/projects/vitaguard-franca/installations`
> com `x-goog-api-key`, `X-Android-Package` e `X-Android-Cert` deve dar HTTP 200.

## Projetos legados (descontinuar)

| Projeto | Numero | Status |
|---------|--------|--------|
| botao-do-panico-franca | 328950304958 | Legado |
| Bot_pan | 195900979777 | Legado |
| Botao do Panico | 531070330522 | Migrar chave do mapa web |

## Deploy apos trocar chaves

```bash
bash scripts/deploy-fase8-estacoes.sh
```

O frontend precisa rebuild para injetar `VITE_GOOGLE_MAPS_API_KEY`. O backend recarrega `GOOGLE_MAPS_API_KEY` no `docker compose up`.

## Troubleshooting — "Oops! Something went wrong"

Mensagem cinza do Google no mapa = **rejeicao da chave no navegador** (nao e bug de polyline).

### Checklist na Browser Key (`VITE_GOOGLE_MAPS_API_KEY`)

Projeto **vitaguard-franca** → APIs e servicos → Credenciais → Browser Key (Firebase).

1. **APIs habilitadas no projeto**
   - Maps JavaScript API → status **Ativada**
   - Faturamento ativo no projeto (obrigatorio para Maps)

2. **Restricoes de API da chave**
   - Se a chave estiver restrita, incluir **Maps JavaScript API** na lista.
   - Chaves Firebase costumam vir so com APIs Firebase — e preciso **adicionar Maps JavaScript API** manualmente.
   - Nao usar a chave Roads (`GOOGLE_MAPS_API_KEY`) no frontend.

3. **Restricoes de aplicativo (HTTP referrers)**
   - `https://panico.franca.sp.gov.br/*`
   - `http://localhost:3691/*` (dev local)
   - Evitar typo (`http` vs `https`, barra final, dominio sem `www` se o acesso for sem `www`).

4. **Rebuild obrigatorio apos trocar `.env`**
   ```bash
   docker compose build --no-cache frontend
   docker compose up -d frontend
   ```

### Como confirmar no navegador

1. Abrir `/admin/eventos` → F12 → Console.
2. Erros comuns:
   - **`ApiTargetBlockedMapError`** → restricao de API da chave **nao inclui Maps JavaScript API** (tipico em Browser Key Firebase). Corrigir em Credenciais → editar chave → Restricoes de API → adicionar **Maps JavaScript API** (ou criar chave nova so para o mapa web).
   - `RefererNotAllowedMapError` → referrer HTTP nao autorizado na chave.
   - `ApiNotActivatedMapError` → Maps JavaScript API nao ativada no projeto.
   - `InvalidKeyMapError` → chave errada ou revogada.

### Chave embutida no build

A chave e injetada em **tempo de build** (Vite). Conferir no servidor:

```bash
grep '^VITE_GOOGLE_MAPS_API_KEY=' .env
# deve ser a Browser Key (prefixo tipico AIzaSyAR1... do vitaguard-franca)
# NAO copiar GOOGLE_MAPS_API_KEY (Roads/backend) para VITE_
```

## Referencias

- [GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md)
- [GUIA_DEPLOY_SERVIDOR_172_21_31_167.md](../infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md)
