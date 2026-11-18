# Sessão — Níveis de abrangência e RN chat/camuflagem

- **Data:** 18/11/2026
- **Plano:** Linha 11 concorrente (`niveis_abrangencia_capabilities-18_11_26-08_46.md`). **F1.S110 `[x]`**. Linha vigente (Auditoria) inalterada; próximo dela: **F1.S1.P6**.

## Sumário executivo

Design aprovado: níveis N1–N4 por instalação (tenant = stack; SaaS depois), matriz de capabilities, APK único (sem flavors), troca só por ADMIN_MASTER, N1 com aviso, downgrade com graça. RN imediata: em camuflagem, chat do titular nasce desligado com opt-in e ciência do risco. Documentados RN-003 / RN-045 / RN-BP-30, ADR-003, ARQ-003, plano e anexo da matriz.

## Commits da sessão

- (este encerramento) docs da Linha 11 + sessão

## Problemas

- Nenhum bloqueio técnico nesta sessão (só documentação).

## Decisões

- Abordagem 1: matriz de capabilities; proibido flavor/APK por nível.
- Chat interativo desde N2; RN-045 transversal.
- Próxima implementação: **F2.S140.P1**.

## Próximas ações

- Onda 0 arquivo L2/L3/L4/L5/L7/L10 concluida na mesma data (ver `PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md`).
- Novo chat / produto: **F2.S140.P1** e/ou **F4.S1** PWA.
- Linha 1: **F1.S1.P6**.
- **PEND-20261118-004**: plano de teste geral.
