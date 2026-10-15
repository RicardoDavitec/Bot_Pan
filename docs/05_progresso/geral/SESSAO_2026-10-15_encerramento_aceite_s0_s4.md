# Sessão 2026-10-15 — encerramento do dia: aceite S0–S4

## Sumário executivo

Dia de fechamento das ondas corretivas S0 a S4 da Auditoria Corretiva Bot_Pan. De manhã saiu o
código de S2, S3 e S4 (P1–P6). À tarde entraram as decisões do PO (S4.P7–P10) e a correção do deploy
S3/S4. Ao final, o PO aceitou tudo no servidor e no APK, e S0–S4 ficaram `[x]`. S5 (manuais por perfil)
está liberada.

Detalhe técnico das etapas:
[SESSAO_2026-10-15_s2_integridade_alerta_codigo.md](SESSAO_2026-10-15_s2_integridade_alerta_codigo.md) e
[SESSAO_2026-10-15_s3s4_governanca_coerencia_codigo.md](SESSAO_2026-10-15_s3s4_governanca_coerencia_codigo.md).

## Commits da sessão (36)

| Bloco | Commits | Conteúdo |
|-------|---------|----------|
| S2 | `4a5de83`..`bc18231` | P1–P8, script `deploy-s2-auditoria.sh` |
| S2.P8 push | `6fd911b`..`c9e4cef` | Push sem token desde julho: chave Android do Firebase restrita por referrer (corrigida no GCP), pendências SMS e Xiaomi |
| S3 | `7eea970`..`d965868` | Privacidade do contato, conta pendente, e-mail/CPF opcionais, LGPD, auditoria com origem |
| S4.P1–P6 | `e134ecf`..`394dcbf` | `acknowledgedAt`, constantes/enum, fila de áudio, cuidador aciona, RN e arquitetura |
| Deploy S3/S4 | `bf8111b`, `7415f78` | Script de aceite; login auditado sem depender da senha de teste |
| S4.P7–P10 | `64cdb54`..`9f5bb5e` | Termos PT-BR, consentimento de áudio, operador encerra evento, configurações no banco |
| Aceite | `b918e01`, `fd6cac2` | S3/S4 às 14:42; S0.P5, S1, S2.P3 e S2.P7 às 14:49 |

## Aceite do PO

- `deploy-s3s4-auditoria.sh` no servidor: exit 0, 20 checagens OK.
- APK e painel: S3 P1–P5 e S4 P1–P10 operacionais (14:42).
- S0.P5 (busca SIGS, PEND-20261013-001), S1, S2.P3 e S2.P7 OK (14:49).

## Problemas

- Push Expo parado desde 01/07: chave Android do Firebase restrita a sites (`API_KEY_HTTP_REFERRER_BLOCKED`). Corrigido no GCP, sem rebuild.
- Deploy S3/S4 reprovava o login: a senha do seed não confere com o hash dos usuários de teste. O aceite agora usa uma senha errada e checa o `LOGIN_FAILED` auditado.
- Configurações do painel voltavam ao padrão a cada rebuild (arquivo dentro da imagem). Resolvido em S4.P10 com a tabela `app_setting`.

## Decisões

- O cuidador aciona SAÚDE e PÂNICO pelos titulares que acompanha (S4.P6).
- RN-039: termos aceitos pela API em português brasileiro; RN-014: consentimento específico para gravar áudio.
- RN-042: o operador encerra o evento após tentativa frustrada, contato efetivo ou 2 h sem atividade, avisando o grupo por SMS e e-mail.
- A medição do alarme no Xiaomi sai da S2.P8 e vai para PEND-20261015-002.

## Estado do plano

- S0–S4 `[x]`; S5 `[ ]` liberada.
- Pendências abertas: PEND-20261015-001 (confirmar alerta por resposta SMS), PEND-20261015-002 (alarme Xiaomi com app fechado), PEND-20260925-007 (roadmap 6.3).

## Próximas ações

1. S5.P1: manual do titular para o fluxo de pânico, já com as mudanças de S3/S4.
2. PEND-20261015-002: medir a baseline do alarme no Poco F5 com o push restaurado.
3. 16/10 cedo, com o PO: anexar este `SESSAO_*` ao GLPI (fase de Implementação, projeto 24 ou 25) e
   registrar o acompanhamento. Adiado em 15/10: estação sem `~/.secrets/glpi.env`.
