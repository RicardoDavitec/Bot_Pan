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

## PF1 — fechamento (10:55)

PF1 concluída: módulo de perfil nos três apps, testes dedicados de pânico e notificações e SOS com paciente explícito.

| Hash | Item |
|------|------|
| `539be36` | PF1.P3/P4 — spec de pânico (titular-contato aciona; pendente/encerrado não recebe) |
| `860ad8e` | PF1.P5 — `GET /integrations/samu/sos/patients` + escolha «Para mim / Para <titular>» no APK |
| (este) | APK `v2.21_vc62`, `scripts/deploy-pf1-perfis.sh`, plano PF1 `[x]` |

- APK: `releases/mobile/apk/bot_pan_vitaguard_v2.21_vc62_30-09-26_10-53.apk` (instalação via adb no Windows).
- Servidor: `bash scripts/deploy-pf1-perfis.sh` (sem migration nova).

## PF2 — fechamento (11:32)

PF2 concluída: mesmo caminho de cadastro e acesso para todos os perfis.

| Hash | Item |
|------|------|
| `95746a3` | PF2.P1 — cadastro web/APK com Contato e Cuidador, justificativa e `?perfil=&convite=` (convite vira vínculo pendente) |
| `8aa922f` | PF2.P2 — chave «Também é contato» no painel (novo, edição, aprovação) |
| `16851ac` | PF2.P3 — senha temporária + `mustChangePassword` no cadastro assistido; `/trocar-senha` no web; remove painel estático antigo |
| `d9a329f` | PF2.P4 — abas do APK por perfil; aba «Apoio» com convites e titulares apoiados |
| (este) | APK `v2.22_vc63`, `scripts/deploy-pf2-perfis.sh`, plano PF2 `[x]` |

- Os quatro commits do PF2 levam no nome um horário adiantado (11-35 a 12-25); os horários reais estão no plano (11:19–11:32).
- APK: `releases/mobile/apk/bot_pan_vitaguard_v2.22_vc63_30-09-26_11-29.apk`.
- Servidor: `bash scripts/deploy-pf2-perfis.sh` (sem migration nova).

## PF3 + PF4 — fechamento conjunto (11:56)

PF3 (vínculo de contato) e PF4 (acesso e senha) concluídas e empacotadas juntas para um único teste no servidor.

| Hash | Item |
|------|------|
| `4cfd85b` | PF3.P1 — `GET /contacts/search` (exato → similaridade, 2 buscas / 15 min) e preview auditado; sai `lookup-by-cpf` |
| `abe7da0` | PF3.P2 — entrada manual e convite (`ContactInvite`, SMS + e-mail), reenvio 1×/h, cadastro consome convites por celular/CPF; APK e painel refeitos |
| `3e2ad58` | PF3.P3 — recusa, encerramento com motivo (titular/operador) e rotas `supporting`; aba «Apoio» com Recusar/Deixar |
| `33c9f72` | PF3.P4 — «Deixar de ser contato» encerra vínculos; co-contatos só com nome; RN-BP §6.1 |
| `7d95859` | PF4.P1 — esqueci-a-senha e reativação por código SMS; sai `forgot-password`; cadastro nunca assume conta existente |
| `f2bcce0` | PF4.P2 — guard `PASSWORD_CHANGE_REQUIRED`, `PASSWORD_MAX_AGE_DAYS`, «Forçar troca de senha» no painel |
| (este) | APK `v2.23_vc64`, `scripts/deploy-pf3-pf4-perfis.sh` |

- Local: `tsc` backend/web/mobile (mobile só com os 2 erros antigos de `buscar-cuidador`/`evento-salas`), `nest build`, `vite build`, jest 36 suítes / 155 testes.
- APK: `releases/mobile/apk/bot_pan_vitaguard_v2.23_vc64_30-09-26_11-55.apk`.
- Servidor: `bash scripts/deploy-pf3-pf4-perfis.sh` (sem migration nova). SMS/e-mail reais dependem de `SMTP_HOST` e `PUBLIC_WEB_ORIGIN` no `.env` (ver `apps/backend/.env.example`).
- Compatibilidade: APK ≤ 2.22 perde «Esqueci minha senha» (rota antiga removida) e a inclusão por CPF; aliases `my-support-links`/`leave-as-contact` seguem até PF6.

## PF6 + PF7 (preparo do UAT geral) — 15:05

PF6 (limpeza de legados) concluída; PF7.P2 (docs) concluída; PF7.P1 preparado para um único deploy e teste geral no servidor.

| Hash | Item |
|------|------|
| `d12f126` | PF6 — backend sem `supportOnly`/`active`/`contactCpfs`/`ownerType`, sem aliases `leftAt`/`leaveJustification` e sem rotas `my-support-links`/`leave-as-contact` |
| `00aecc3` | PF6 — público da release por `audienceRoles` + `audienceContacts` (painel com caixas), `minSupportedBuild` (padrão 65) e modal de atualização obrigatória no APK; APK 2.24/vc65 |
| `a961d27` | PF7.P2 — RN-BP §2/§3/§6/§9, cuidador § 0, app-releases; flag `BOT_PAN_OPERATOR_PROFILES` removida |
| `bb53efc` | PF7.P1 — checklist do UAT geral (anexo PF0) e `scripts/deploy-pf-geral.sh` |

- Verificações `rg` do anexo PF6 vazias; `tsc` backend/web/mobile (mobile com os 2 erros antigos), `nest build`, `vite build`, jest 37 suítes / 159 testes.
- APK: `releases/mobile/apk/bot_pan_vitaguard_v2.24_vc65_30-09-26_15-02.apk`.
- Servidor: `bash scripts/deploy-pf-geral.sh` (sem migration nova); depois publicar o APK 2.24 no Centro de Distribuição.
- Compatibilidade: APK ≤ 2.23 não recebe o bloqueio (ignora `minSupportedBuild`), só a atualização comum; reinstalar a 2.24 em todos os aparelhos do UAT.

## Próximas ações

- **UAT geral (PF7.P1)** no VM067 com a TARM: checklist do anexo PF0 § «Checklist do UAT geral».
- **PF7.P3** (arquivar plano em `legados/`) só depois do UAT e da decisão sobre PF5 (log de download, multi-app, aprovação por ramo, relatório).
