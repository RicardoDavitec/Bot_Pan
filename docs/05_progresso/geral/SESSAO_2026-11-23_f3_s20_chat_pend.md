# Sessão 2026-11-23 — F3.S20 + dual chat Portal Pânico/SAMU

## Sumário executivo

Fechou **F3.S20.P1** (specs). Executou UAT parcial do roteiro **F3.S20.P2** (N1–N4); achados viraram **PEND-20261123-001/002**. Corrigiu gate da aba Chat no APK (`caps.samu` → `chat || samu`) e alinhou dois canais: Portal WEB do Pânico (`chat` ≥ N2) e Portal WEB SAMU (`samu` = N4). Prefs de sala ocultas em N1/camuflagem. AAB 2.29/vc69 preparado; reset de upload key Play aguarda cooldown até 25/11 14:07 UTC.

## Commits da sessão (até o push deste encerramento)

| SHA | Mensagem |
|-----|----------|
| 2866670 | docs(ops): watchdog adb do servidor SMS |
| c6a4943 | feat(sms): diagnostico por etapas no teste de conexao |
| 91262d8 | fix(web): Gestao de Releases fora de portal.full PEND-005 |
| 79fe7ec | test(backend): fecha F3.S20.P1 specs coverage e camuflagem |
| *(este)* | fix dual chat + PEND-001/002 + sessão |

## Problemas

- Aba Chat APK gated só por SAMU → sala VitaGuard invisível em N2/N3.
- Prefs de sala editáveis com `chat=false` (N1).
- Play Console: SHA1 upload key FC:97 ≠ chave antiga 71:F3; reset pedido, cooldown 2 dias.
- Graça G.1–G.5 do roteiro ainda não executada.

## Decisões

- Dois níveis de chat explícitos em APK, PWA e coluna Eventos ao Vivo: Portal Pânico vs Portal SAMU.
- PEND-001/002 fechadas em código; F3.S20.P2 marcado `[t]` até reteste + graça.
- Reteste completo = **primeira tarefa de 24/11**.

## Próximas ações

1. ~~Reteste N1.6, N2.3, N2.6, N3.geral + G.1–G.5~~ → **OK 24/11 07:54** (F3.S20.P2 `[x]`).
2. Após 25/11 14:07 UTC: reenviar AAB com upload key FC:97.
3. L11 **F4.S40** homolog PO; L12 **F3.S30** liberado.
