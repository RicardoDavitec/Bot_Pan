# Sessão 2026-11-18 — F2.S140 (níveis / capabilities backend)

## Sumário executivo

Fechou **F2.S140** (P1–P4): `coverageLevel` + matriz + GET/PUT, guards fail-closed com graça em salas OPEN, e RN-045 (opt-in chat do titular em CAMOUFLAGE). Sem push nesta S (push após S142, pedido PO).

## Commits da sessão (S140)

| SHA | Mensagem |
|-----|----------|
| be7a409 | F2.S140.P1 coverageLevel matriz e GET capabilities |
| b271f9b | F2.S140.P2 PUT coverageLevel ADMIN_MASTER audit |
| 7ab1f07 | F2.S140.P3 guards capabilities e graca salas |
| 1c74702 | F2.S140.P4 opt-in chat titular camuflagem RN-045 |

## Problemas

- Pasta Nest `coverage/` conflitou com `.gitignore` `coverage/` (Jest) → módulo em `coverage-level/`.
- Specs SAMU precisaram mock de `CoverageGuardService`.

## Decisões

- Default `coverageLevel=4` (comportamento atual completo).
- Graça: sem capability `chat`, não semeia sala nova; salas já abertas seguem.
- Opt-in camuflagem: versão `RN-045-v1` + audit `camouflage_chat_opt_in`.
- Migration `20261118111000_f2_s140_p4_camouflage_chat_opt_in` (aplicar no servidor no rebuild).

## Próximas ações

1. **F2.S141** — seletor e menus no painel.
2. **F2.S142** — APK/PWA consomem capabilities + fluxo ciência.
3. Push + `migrate deploy` + rebuild Docker após S142.
