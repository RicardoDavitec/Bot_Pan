# Anexo F2.S44 — Rollout, flags e rollback

> Fase: **F2.S44** · Plano: [`../contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](../contingencia_operadores_cuidador_chat-21_09_26-11_57.md)
> Criado: 21/09/2026 11:57

## F2.S40.P1 — Checklist baseline VM067

- [ ] `git pull` SAMU (`teste-sigs-samu-operacional`) + Bot_Pan (`main`) — hashes registrados no plano CO0.
- [ ] Bot_Pan: `COMPOSE_PROJECT_NAME=bot_pan docker compose --env-file .env build && up -d`.
- [ ] SAMU: compose prod/dev conforme runbook; volume postgres correto.
- [ ] SOS pânico intermedia: `TARM_REGISTRADO`, Header preenchido.
- [ ] SOS saúde: matrícula SIGS; lane correta.
- [ ] Chat APK: teclado + mensagem TARM ↔ APK.
- [ ] Busca SIGS admin/TARM: sem timeout 3s (env `SAMU_SIGS_TIMEOUT_MS` ≥ 20000 no Bot_Pan).
- [ ] APK versão anotada (vc pós-F2.S35).

## Flags e variáveis (propostas)

| Flag / env | Repo | Efeito se off |
|------------|------|----------------|
| ~~`BOT_PAN_OPERATOR_PROFILES`~~ | Bot_Pan | Removida no F2.S66 (30/09/2026): opção B (`role = OPERADOR`) não tem volta por flag |
| `CAREGIVER_MODE_ENABLED` | Bot_Pan | Esconde fluxo cuidador APK |
| `CHAT_INTEGRATED_UI` | Bot_Pan mobile | `off` = duas abas (fallback) |
| `BOT_PAN_CAREGIVER_CHAT_BETA` | Bot_Pan | Permite F2.S43 antes F2.S42 completo (exceção CO-P2) |
| SAMU `features.sos` / `features.chat` | SAMU | 403 bridge — fail-closed |
| `SAMU_SIGS_TIMEOUT_MS` | Bot_Pan | Busca pacientes |

## Ordem de deploy recomendada

1. Snapshot DB Bot_Pan + SAMU (homolog antes prod).
2. SAMU backend (contrato chat se F2.S43.P1).
3. Bot_Pan backend (F2.S41 → F2.S42 → F2.S43 commits separados preferível).
4. Bot_Pan web.
5. APK (último; loja/USB homolog).

## Rollback por incidente

| Sintoma | Ação imediata | Root cause depois |
|---------|---------------|-------------------|
| SOS não cria ocorrência | SAMU `features.sos` off + comunicado; Bot_Pan mantém alerta local | Logs bridge M2M |
| Chat 403 em massa | Verificar `features.chat` + origem Bot_Pan na ocorrência | Migration attendance |
| Operador edita titular errado | Hotfix em `admin-scope.ts` / `permissions.ts` (flag removida no F2.S66) | F2.S41.P2 teste |
| APK crash pós-SOS | Distribuir build anterior; `CHAT_INTEGRATED_UI=off` | Mobile stack trace |
| Postgres migration fail | **Não** `push --force`; restaurar snapshot | Diff schema |

## Comunicação

- Homolog: `panico.franca.sp.gov.br` / `samu.franca.sp.gov.br`.
- Janela de change: preferir terça/quinta manhã; TARM avisado se chat/SOS tocados.

## Critério sucesso F2.S44

Qualquer fase F2.S41–F2.S43 pode voltar ao baseline F2.S40 em **< 30 min** (flags + redeploy, sem restore DB), exceto migration irreversível — por isso F2.S41 opção A preferida.
