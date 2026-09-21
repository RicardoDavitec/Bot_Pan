# Sessão 2026-09-21 — Plano CO, operadores, cuidador e roster de homolog

> Encerrada: 21/09/2026 14:59 · Branch: `main`

## Sumário executivo

Plano de contingência **CO** (operadores web, cuidador ↔ titular saúde, chat CRU) implementado no Bot_Pan e publicado. Homolog: senha única `teste123`, quatro cuidadores fake, redistribuição de perfis e lista A4 paisagem para testes. Docker Bot_Pan (backend/frontend) e SAMU prod recriados nesta máquina. APK ficou a cargo do build local do operador (não gerado neste WSL).

## Commits (hoje)

| Hash | Item |
|------|------|
| `ee4b160` | Timeout SIGS, chat APK e authorKind de contato |
| `0ef308b` | Teste: contato USER mapeia `authorKind=CONTACT` |
| `7fe31e9` | Plano CO: operadores, cuidador, chat (API, web, APK cuidador) |
| `d116163` | Roster A4 + scripts de seed/redistribuição de perfis |
| *(este)* | Encerramento da sessão |

## Entregue

- Opção A: `ADMIN` + `service` (`PANIC` / `HEALTH` / `BOTH`); rótulos Operador; escopo em `admin-scope.ts`.
- SOS/chat do cuidador com `patientBotPanUserId`; aba SAMU no modo cuidador; `/admin/samu-chat`.
- Banco homolog: 43 senhas `teste123`; perfis redistribuídos; cuidadores fake1–fake4; Claudia Barra permanece titular saúde SIGS `575103`.
- Lista: `docs/05_progresso/geral/roster_homolog_usuarios_A4.html`.

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| `tsc` web falha em stories | `@storybook/react` ausente (pré-existente). Build Docker do frontend concluiu. |
| `build:mobile:apk:paralelo` | `package_name` VitaGuard ≠ variante paralelo. APK não gerado aqui. |
| `apps/mobile/android/` sujo | Efeito do build local do APK (ícones, `google-services.json`, módulos nativos). **Não** entrou no commit. |

## Decisões

- Plano CO aprovado com **opção A** (sem enum `OPERADOR`).
- Contatos de emergência ativos permaneceram usuário pânico (contato) na redistribuição.
- UAT CO0.P1, CO1.P5, CO2.P4 e CO3.P5 continuam abertos.

## Próximas ações

1. Instalar o APK gerado na máquina local e exercitar o roster (operador, titular, cuidador, chat).
2. Revisar o working tree Android antes de outro commit (não misturar com a sessão CO).
3. Fechar UAT do plano CO e só então `git mv` para `legados/` (CO5).
