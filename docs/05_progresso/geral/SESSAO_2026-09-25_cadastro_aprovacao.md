# Sessão 2026-09-25 — cadastro público e aviso na aprovação

> Encerrada: 25/09/2026 14:30 · Branch: `main`

## Sumário executivo

Higiene do Git e retificação do anexo PROTEGE de manhã. À tarde, o painel ganhou Opções de Cadastro, o cadastro público passou a pedir celular e perfil, e a aprovação avisa por SMS e e-mail. Backend e frontend foram reconstruídos (painel 0.2.7, build 7).

## Commits

| Hash | Item |
|------|------|
| `2bc1e48` | Análise do anexo PROTEGE e pendências |
| `05a5d80` | Higiene Git e retificação PROTEGE |
| `ee8df17` | Abertura das pendências 008 e 009 |
| `a6b6c56` | Opções de Cadastro e aprovação automática de Usuário pânico |
| `13a9242` | Celular, perfil preferencial e aviso SMS/e-mail |

## Entregue

- Quadro Opções de Cadastro: autorização automática de Usuário pânico (marcada por padrão) e importação SIGS movida para esse quadro. Rótulos de Configurações em português.
- Cadastro público (`/signup`): telefone celular obrigatório e perfil Usuário pânico, Usuário saúde ou Usuário pânico e saúde. A fila de pendentes mostra telefone e o perfil pedido.
- Na aprovação (`PENDING` → `ACTIVE`), SMS e e-mail com links de login e do portal do aplicativo. Falha de canal não desfaz a aprovação.
- **PEND-20260925-001** a **006**, **008** e **009** marcadas concluídas.

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| E-mail de aprovação não sai sem servidor | `SMTP_HOST` ausente: o log registra a falha e o SMS segue o Twilio. |
| `apps/mobile/android/` sujo | Prebuild local. Fora do commit. |

## Decisões

- **PEND-20260925-007** permanece índice do roadmap. Nenhuma fatia (SMS de emergência, wearable, dead-man, custódia) entrou nesta sessão.
- **PEND-20260923-002** (mural SAMU) segue aberta. O GPS do notebook já estava tratado.

## Próximas ações

- Configurar `SMTP_HOST` (e credenciais) se o e-mail de aprovação precisar sair de fato.
- Não promover fatia do roadmap 6.3 sem plano S/P e custo.
