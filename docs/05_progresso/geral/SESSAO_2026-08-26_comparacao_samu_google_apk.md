# SESSAO 2026-08-26 — comparacao SAMU / Google APIs / APK

## Sumario Executivo

Sessao de analise cruzada Bot_Pan x SAMU Operacional. Checkout local estava 269 commits atras da `main` (rewrite abril); alinhado a `origin/main` `71ed059` (hotfix Roads). Principio: **melhorar os dois projetos independentes**, nao unificar recursos. Recorte: APIs Google (GCP `vitaguard-franca`) e formatacao/recursos de APK. Proposta e riscos documentados. Usuario pediu commit/push, backup Bot_Pan e implementacao depois (SAMU backup por conta do operador).

## Commits da sessao

Nenhum commit de codigo nesta data antes do encerramento. Sync local: `git reset --hard origin/main` apos backup branch `backup/local-rewrite-2026-08-26` e stash `pre-sync rewrite local 2026-08-26`.

## Problemas

- Workspace local era um rewrite HTML/Flutter (portas 3790) sem M2M/estacoes/SSE; o SAMU ja consome a API de producao.
- Incidente GCP 08/2026 (SKU Roads – Route Traveled) no mapa de panico; regra compartilhada: GPS cru, Roads OFF.
- `CHECKLIST.md` 83,8% mede o ciclo de 6 semanas de abril; nao e fonte da main atual.

## Decisoes

- Projetos permanecem independentes (repos, deploys, packages, keystores).
- Copiar ideias, duplicar codigo local; sem lib npm interna.
- Eixos de melhoria: Google APIs (custo/circuit/Nominatim condicional) e APK (data, script WSL, icone/signing no SAMU).
- Ordem: docs + sessao → commit/push → backup → implementar S1/S2 no Bot_Pan e itens equivalentes no SAMU.
- Nao anexar GLPI nesta sessao (nao pedido).
- Nao restaurar o stash do rewrite no `main`.

## Proximas acoes

1. S1 — data `DD/MM/AAAA - hh:mm` no portal/distribuicao APK.
2. S2 — `build-mobile-apk.sh` SDK Linux + bloco adb.
3. No SAMU (repo irmao): icone adaptativo, skill `empacotar-apk`, spec Roads, plugin signing com keystore proprio.
4. S3 Nominatim so se houver geocode de endereco.

## Referencias

- Plano (legado): [`../legados/melhorias_google_apk_independentes-26_08_26-16_38.md`](../legados/melhorias_google_apk_independentes-26_08_26-16_38.md)
- GCP: [`../infra/GCP_VITAGUARD_FRANCA_CHAVES.md`](../infra/GCP_VITAGUARD_FRANCA_CHAVES.md)
