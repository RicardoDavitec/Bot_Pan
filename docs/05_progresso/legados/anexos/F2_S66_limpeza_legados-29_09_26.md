# Anexo F2.S66 — Limpeza de código legado

> Fase **F2.S66** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)
> Revisão 30/09/2026: as colunas saem já na migration de F2.S60 (base de teste recriada). Aqui fica só o código que sobrou.

## Colunas removidas em F2.S60 (referência)

| Tabela | Coluna | Substituída por |
|--------|--------|-----------------|
| `User` | `support_only` | `role = CONTATO` / `contact` / `service` do operador |
| `User` | `active` | `account_status = INATIVO` |
| `EmergencyContact` | `cpf`, `name`, `phone`, `email` | `contactUser.*` (+ `display_name`) |
| `EmergencyContact` | `left_at`, `leave_justification` | `status`, `ended_at`, `ended_by`, `end_reason` |
| `DeviceToken` | `owner_type`, `owner_id` | `user_id` (FK) |
| `CaregiverProfile` | `active` | `User.account_status` |
| `AppRelease` | `target_audience` | `audience_roles`, `audience_contacts` |
| enum `RegistrationSource` | `INVITED` | — |

Mantidas: `registration_source` (origem), `must_change_password` (contingência/rotação), `service` (escopo com `CHECK`).

## Código a remover

| Item | Onde |
|------|------|
| `INVITED_INITIAL_PASSWORD`, `INVITED_LEGACY_PASSWORDS`, `tryMigrateLegacyInvitedPassword` | `auth/auth.service.ts`, `contacts/contacts.service.ts` |
| Resgate de conta `INVITED` e reativação no `register` | `auth/auth.service.ts` |
| `resolveLinkedUserId` (criação de `User` pelo titular) | `contacts/contacts.service.ts` |
| `lookupByCpf` e rota `lookup-by-cpf` | `contacts/*`, APK `contacts.tsx`, `lib/api.ts` |
| `replicateUserToEmergencyContacts` | `contacts/contacts.service.ts` e chamadas |
| `linkEmergencyContactsFromCpfs`, `normalizeContactCpfs`, `contactCpfs` no cadastro | `auth/auth.service.ts`, `register.dto.ts`, APK `register.tsx` |
| Resolução de contato por CPF/e-mail | `panic-events.service.ts` `notifyEmergencyContacts` |
| E-mail placeholder `invited+…@bot-pan.local` | `contacts.service.ts`, seeds |
| Heurística `isTitular` por `registrationSource`/device/pânico | `auth/web-profile.ts` |
| `supportOnly` em escopo e perfis | `admin/admin-scope.ts`, `web/src/lib/titular-profile.ts`, `web/src/admin/permissions.ts`, DTOs de usuário |
| `ownerType` `CONTACT` | `device-tokens/*`, `create-device-token.dto.ts` |
| `forgot-password` antigo | `auth.controller.ts`, `auth.service.ts`, telas web/APK |
| `targetAudience` `USER`/`CONTACT` | `app-releases/*`, `admin-distribution-page.tsx` |
| Fixtures antigas | `web/src/storybook/*`, `backend/prisma/seed.ts`, specs |

## Verificação

Deve voltar vazio fora de `migrations/` e deste anexo:

```bash
rg -n "supportOnly|support_only|Trocar123|trocar1|INVITED|ownerType|replicateUserToEmergencyContacts|lookupByCpf|leftAt|leaveJustification|targetAudience|contactCpfs" apps/ --glob '!**/migrations/**' --glob '!**/node_modules/**'
rg -n "role === '(USER|ADMIN)'|'USER', 'ADMIN'|Roles\('ADMIN'" apps/ --glob '!**/node_modules/**'
```

Depois: `build-backend`, `build-web`, `build-mobile` verdes e `minSupportedBuild` publicado para forçar a atualização dos aparelhos de teste.
