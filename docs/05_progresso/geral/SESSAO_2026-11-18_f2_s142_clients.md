# Sessão 2026-11-18 — F2.S142 (APK + PWA capabilities)

## Sumário executivo

Fechou **F2.S142**: clients buscam/cacheiam capabilities; abas SAMU/chat/home respeitam a matriz; titular em CAMOUFLAGE faz ciência RN-045 na sala.

## Commits

| SHA | Mensagem |
|-----|----------|
| 2f26a5b | F2.S142.P1 fetch cache coverage capabilities |
| 5bf3309 | F2.S142.P2 UI abas por matriz capabilities |
| 3faab6a | F2.S142.P3 opt-in chat camuflagem titular |

## Problemas

- Titular sem opt-in recebia 404 na sala; ajustado para 403 `CAMOUFLAGE_CHAT_OPT_IN_REQUIRED`.

## Decisões

- Cache AsyncStorage no APK; hook web reutilizado na PWA.
- Aba Chat do APK = SAMU (some se `samu` off).
- Push + rebuild Docker após esta S (pedido PO); migration P4 no `migrate deploy`.

## Próximas ações

1. Servidor: pull + migrate + compose rebuild.
2. Smoke GET/PUT coverage + painel seletor + aba SAMU.
3. **F3.S20** testes internos.
