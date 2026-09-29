# Sessão 2026-09-29 — perfil Contato e plano de correção PF

> Encerrada: 29/09/2026 16:51 · Branch: `main`

## Sumário executivo

Sincronização dos repositórios (nada pendente em SHA). Análise do cadastro e acesso do perfil Contato e do modelo de perfis em `User`. A análise virou a **Linha 5** de planos ativos: correção de perfis pela opção B, contato por convite com código SMS, `EmergencyContact` como vínculo puro, download público do APK e limpeza de campos legados. Só documentação nesta sessão; nenhum código alterado.

## Commits

| Hash | Item |
|------|------|
| (este) | Plano PF, anexos PF2–PF6, índice e sessão |

## Achados principais

- **Tomada de conta:** senha fixa `Trocar123!` para contas convidadas; cadastro público assume conta `INVITED` ou inativa sem prova de posse; esqueci-a-senha só com e-mail e CPF; `mustChangePassword` só respeitado pelo APK.
- **Emergência:** `panic-events.service.ts` bloqueia o pânico de quem é contato de qualquer titular, inclusive titulares (casal que se cadastra mutuamente).
- **SMS:** o escalonamento por SMS não filtra `leftAt`; quem saiu do papel de contato continua recebendo.
- **Privacidade:** `lookup-by-cpf` devolve nome, e-mail e telefone de qualquer CPF; vínculo criado sem aceite; co-contatos veem telefone e e-mail uns dos outros.
- **Modelo:** `role=USER` junta titulares e contato; `supportOnly` tem dois significados (contato e ramo saúde legado de operador); `EmergencyContact` copia dados do `User`; editar um contato no painel o converte em titular.
- **APK:** download só no portal com login; contato convidado não tem senha para entrar.

## Decisões

- PO escolheu a **opção B**: `role` = tipo de conta (`TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`); `service` = escopo só para titular e operador, com `CHECK` no banco. Revisa CO1.P1 (opção A).
- Cuidador já segue o padrão alvo (papel próprio + perfil 1:1 + vínculo N:N); só perde `CaregiverProfile.active` duplicado.
- Plano entra como **Linha 5 (concorrente explícita)**: [`../planos_ativos/correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../planos_ativos/correcao_perfis_contato_cuidador-29_09_26-16_47.md).

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| `apps/mobile/android/` sujo (`.gitignore` sem regra do keystore, versão 2.20/vc61, assinatura `upload`) | Prebuild local de release. Fora do commit; restaurar o `.gitignore` antes de qualquer commit nessa pasta. |
| `.sha256` de releases e `.code-workspace` em `apps/web/src/assets/icons/` não rastreados | Fora do commit. |

## Próximas ações

- **PF0.P1** — pânico bloqueado só por perfil contato (hotfix mais urgente), junto com PF0.P2 (SMS `leftAt`).
- **PF1.P1** — inventário read-only no VM067 e decisões do PO sobre casos ambíguos.
