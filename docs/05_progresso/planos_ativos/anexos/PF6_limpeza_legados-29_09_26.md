# Anexo PF6 — Limpeza de campos e código legados

> Fase **PF6** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)

Só executar após PF2–PF4 em produção e o gate PF6.P1. Snapshot do Postgres antes (dump gerado e guardado no Windows `F:`, nunca no VM067).

## Gate de versão (PF6.P1)

```sql
SELECT app_version, count(*) FROM "Device"
WHERE active AND last_seen_at > now() - interval '14 days'
GROUP BY 1 ORDER BY 2 DESC;
```

Meta: ≥ 95 % na versão mínima com PF2–PF4. Abaixo disso, `minSupportedBuild` em `/app-releases/latest` força atualização.

| Data | % na versão mínima | Decisão |
|------|--------------------|---------|
| — | — | — |

## Colunas a remover

| Tabela | Coluna | Substituída por | Fase |
|--------|--------|-----------------|------|
| `User` | `support_only` | `role = 'CONTATO'` (e ramo do operador em `service`) | PF6.P2 |
| `User` | `active` | `account_status = 'INATIVO'` (enum `PENDENTE`/`ATIVO`/`REJEITADO`/`INATIVO`) | PF6.P4 (decisão PO) |
| `EmergencyContact` | `cpf`, `name`, `phone`, `email` | `contactUser.*` | PF6.P3 |
| `EmergencyContact` | `left_at`, `leave_justification` | `ended_at`, `end_reason`, `ended_by`, `status` | PF6.P3 |
| `DeviceToken` | `owner_type`, `owner_id` | `user_id` (FK para `User`, `onDelete: Cascade`) | PF6.P3 |
| `CaregiverProfile` | `active` | `User.account_status` | PF6.P4 (decisão PO) |

Mantidas de propósito: `User.registration_source` (origem, auditoria), `User.must_change_password` (reset assistido pelo operador), `User.service` (escopo, com `CHECK`).

### `DeviceToken`

Tokens com `owner_type='CONTACT'` apontam para `EmergencyContact.id` (contato sem conta). Com todo contato sendo `User`, migrar: token `CONTACT` cujo vínculo tem `contact_user_id` → reatribuir a `user_id = contact_user_id` (se não duplicar); demais apagar. Depois, trocar a chave única para `(user_id, token)`.

### `User.active` → `account_status`

Hoje há dois estados: `active` (inativação pelo próprio usuário, `deactivateAccount`) e `account_status` (aprovação). Unificar:

| `active` | `account_status` | Novo `account_status` |
|----------|------------------|-----------------------|
| true | PENDING | PENDENTE |
| true | ACTIVE | ATIVO |
| true | REJECTED | REJEITADO |
| false | qualquer | INATIVO |

Pontos: `auth.service` (`login`, `validateJwt`, `changePassword`, `forgotPassword`, `register`), `users.service`, `contacts.service.lookupByCpf`, `linkEmergencyContactsFromCpfs`, listagens admin, `caregiver-marketplace.service`.

## Código a remover (PF6.P5)

| Item | Onde |
|------|------|
| `INVITED_INITIAL_PASSWORD`, `INVITED_LEGACY_PASSWORDS`, `tryMigrateLegacyInvitedPassword` | `auth/auth.service.ts`, `contacts/contacts.service.ts` |
| Resgate `INVITED` e reativação sem OTP no `register` | `auth/auth.service.ts` |
| `replicateUserToEmergencyContacts` | `contacts/contacts.service.ts` e chamadas |
| Resolução de contato por CPF/e-mail | `panic-events.service.ts` `notifyEmergencyContacts` |
| E-mail placeholder `invited+…@bot-pan.local` | `contacts.service.lookupByCpf` e seeds |
| `isTitular` por `registrationSource` | `auth/web-profile.ts` |
| `supportOnly` em escopo admin | `admin/admin-scope.ts`, `web/src/lib/titular-profile.ts`, `web/src/admin/permissions.ts` |
| Campos de compatibilidade `supportOnly`/`legacyRole` | `/users/me`, `mobile/lib/api.ts`, `web/src/auth/types.ts` |
| `ownerType` `CONTACT` | `device-tokens/*`, DTO `create-device-token.dto.ts` |
| Fixtures antigas | `web/src/storybook/*`, `backend/prisma/seed.ts`, specs |

Verificação final (deve voltar vazio fora de migrations e deste anexo):

```bash
rg -n "supportOnly|support_only|Trocar123|trocar1|INVITED_INITIAL|ownerType: 'CONTACT'|replicateUserToEmergencyContacts|leftAt|leaveJustification" apps/ --glob '!**/migrations/**' --glob '!**/node_modules/**'
rg -n "role === '(USER|ADMIN)'|'USER', 'ADMIN'|Roles\('ADMIN'" apps/ --glob '!**/node_modules/**'
```

## Rollback

Migrations de contração são irreversíveis sem o snapshot. Rollback = restaurar dump do Windows num banco temporário, reaplicar a migration anterior e o CSV de PF2.P4/PF3.P3. Por isso PF6 só roda depois de pelo menos uma semana estável de PF2–PF5.
