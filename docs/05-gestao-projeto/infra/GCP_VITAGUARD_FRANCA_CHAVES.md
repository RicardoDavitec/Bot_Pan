# GCP vitaguard-franca — chaves Google Maps

> Projeto principal: **vitaguard-franca** (`838125757351`). Centralizar Maps, Roads e Firebase aqui.

## Variaveis no `.env` do servidor

| Variavel | Uso | Origem no GCP |
|----------|-----|----------------|
| `VITE_GOOGLE_MAPS_API_KEY` | Build frontend — Maps JavaScript API | Credenciais → Browser Key (Firebase) |
| `GOOGLE_MAPS_API_KEY` | Backend — Roads API (Snap to Roads) | Credenciais → chave com Roads API habilitada |

## APIs obrigatorias (vitaguard-franca)

1. Maps JavaScript API
2. Roads API

## Chaves no APK (nao vao no `.env`)

- `apps/mobile/google-services.json` — Firebase Android (`AIzaSy...` embutida no JSON)
- Package: `br.gov.sp.franca.vitaguard`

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

## Referencias

- [GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md)
- [GUIA_DEPLOY_SERVIDOR_172_21_31_167.md](../infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md)
