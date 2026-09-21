# Anexo CO1 — Matriz de atores e operadores web

> Fase: **CO1** · Plano: [`../contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](../contingencia_operadores_cuidador_chat-21_09_26-11_57.md)
> Criado: 21/09/2026 11:57

## 1. Atores no ecossistema

| Ator | Bot_Pan `role` / vínculo | Pânico local (VitaGuard) | SOS SAMU | Chat CRU (I4) | Observação |
|------|--------------------------|--------------------------|----------|---------------|------------|
| Titular pânico | `USER`, `service=PANIC` | Sim (botão/contatos) | Sim (`USER`, PANIC) | Sim pós-SOS | — |
| Titular saúde | `USER`, `service=HEALTH` + SIGS | Não aciona pânico titular | Sim (`USER`, HEALTH) | Sim | Paciente = titular |
| Titular ambos | `USER`, `service=BOTH` + SIGS | Sim (pânico) + SOS saúde | Ambos tipos | Sim | Dois fluxos distintos |
| Contato SOS | `EmergencyContact` → `contactUserId` | Push/mural contato | Sim (`CONTACT`) | Sim | Paciente = titular dono |
| Cuidador | `CUIDADOR` + `CaregiverHealthUser` | Recebe alertas saúde (escopo CO2) | Sim saúde (`CONTACT`) | Sim | **Não** dispara pânico |
| Admin master | `ADMIN_MASTER` | Tudo | Pode no app como `OPERATOR` | Via app, não web hoje | Config global |
| Admin legado pânico | `ADMIN`, `service=PANIC` | Mural/cadastro pânico | — | — | Migrar → Operador pânico |
| Admin legado saúde | `ADMIN`, `supportOnly` / HEALTH | Hub saúde | — | — | Migrar → Operador saúde |
| **Operador pânico (alvo)** | `ADMIN` ou `OPERADOR` + PANIC | Mural/eventos pânico | Opcional app | CO3.P2 web | Sem master |
| **Operador saúde (alvo)** | idem + HEALTH | Hub/cadastro saúde | Opcional app | CO3.P2 | Sem master |
| **Operador both (alvo)** | idem + BOTH | União escopos | Opcional app | CO3.P2 | Sem master |
| TARM / REG / RO | User SAMU | — | Recebe ocorrência | `AttendanceMessage` nativo | Fora VitaGuard |

## 2. Mapeamento legado → alvo (CO1.P4)

| Situação hoje (`user_perfil` / UI) | Perfil alvo | `service` | `supportOnly` |
|-----------------------------------|-------------|-----------|---------------|
| Admin Master | (inalterado) | PANIC | false |
| Admin Pânico | Operador pânico | PANIC | false |
| Admin Saúde (support) | Operador saúde | HEALTH | true → **false** após migração |
| (manual) operador both | Operador pânico & saúde | BOTH | false |

**Contingência:** flag `BOT_PAN_OPERATOR_PROFILES=false` ignora discriminador UI e mantém comportamento RF5.

## 3. Matriz permissões (rascunho CO1.P2)

Legenda: ✅ permitido · ❌ negado · 🔶 só leitura

| Ação | Master | Op. pânico | Op. saúde | Op. both |
|------|--------|------------|-----------|----------|
| Config flags SAMU / global | ✅ | ❌ | ❌ | ❌ |
| CRUD titular PANIC | ✅ | ✅ | ❌ | ✅ |
| CRUD titular HEALTH/BOTH | ✅ | ❌ | ✅ | ✅ |
| Mural pânico / eventos | ✅ | ✅ | ❌ | ✅ |
| Hub import Bot_Pan saúde | ✅ | ❌ | ✅ | ✅ |
| CRUD cuidadores | ✅ | ❌ | ✅ | ✅ |
| Chat SAMU web (CO3) | ✅ | 🔶 | 🔶 | 🔶 |

## 4. ADR opção A vs B (CO1.P1)

| | Opção A (recomendada contingência) | Opção B |
|---|-----------------------------------|---------|
| Persistência | `role=ADMIN` + campo/`service` existentes | `role=OPERADOR` novo enum |
| JWT / sessão | Sem breaking change | Todos clients validam role |
| Rollback | Flag UI | Migration down + redeploy |
| Prazo | Menor | Maior (RF-like) |

**Decisão PO (21/09/2026):** **Opção A** aprovada — `role=ADMIN` + `service` (`PANIC` | `HEALTH` | `BOTH`); `supportOnly` legado migrado para `false` (script `Bot_Pan/scripts/co1-migrate-operator-profiles.mjs`). Rollback: `BOT_PAN_OPERATOR_PROFILES=false` + CSV pré-migração.
