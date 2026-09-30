# Sessão 2026-09-30 — PF0 schema de perfis (opção B) no VM067

> Encerrada: 30/09/2026 10:45 · Branch: `main`

## Sumário executivo

PO revisou o plano PF (base é simulacro; a busca de contato alcança toda a base; `contact` agregável). A skill `implemente` foi copiada do samu-operacional. PF0 está concluída e rodando no VM067:

- Schema final da opção B em uma migration única: enums `UserRole` e `UserService`, `contact`, `EmergencyContact` como vínculo puro, `ContactInvite`, `VerificationCode`, `AppReleaseDownload`, `DeviceToken.userId`, CHECKs e `pg_trgm`.
- Backend adaptado.
- Seed com 10 perfis `@bot-pan.teste`.
- Deploy por script.

PF1.P1 e PF1.P2 saíram em paralelo: módulo de perfil no web e no APK, e painel com os perfis novos.

## Commits

| Hash | Item |
|------|------|
| `ea21c41` | Plano revisado (busca em toda a base) + skill `implemente` |
| `4409050` | PF0.P1 schema, migration, backend |
| `f7c6fa7` | PF0.P2 seed |
| `4cdbf68` | PF0.P3 script `deploy-pf0-perfis.sh` |
| `a652f84` | Fluxo: testes de backend/web/Prisma no servidor; APK local via adb |
| `374d937` / `0f03adb` | PF1.P1 / PF1.P2 |
| `ea72bec` | Script sobe o frontend junto; remove workspace solto |
| `ad0d8fa` | Migration atômica e idempotente; view `user_perfil` |

## Problemas

| Sintoma | Causa / correção |
|---------|------------------|
| `migrate reset` inviável | Init é dump PG17 (`\restrict`, `transaction_timeout`). Usar `migrate deploy` + reparo de drift. |
| P3018 `2BP01` no deploy | View manual `user_perfil` dependia de `support_only`; `BEGIN/COMMIT` gerado pelo Prisma deixou a migration parcialmente aplicada. Corrigido e reaplicado. |
| Painel bloquearia operadores | Guard `/admin` só aceitava `ADMIN`; PF1.P1 subiu junto com o backend. |

Detalhe: [`../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-09-30_PRISMA_INIT_DUMP_PG17_E_DRIFT_PF0.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-09-30_PRISMA_INIT_DUMP_PG17_E_DRIFT_PF0.md).

## Próximas ações

- **PF1.P3 / PF1.P4:** testes dedicados (titular-contato aciona pânico; vínculo pendente ou encerrado não recebe alerta).
- **PF1.P5:** SOS com paciente explícito (casos no spec) e escolha «Para mim / Para <titular>» no APK.
