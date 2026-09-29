# Anexo PF2 — Modelo de papéis (opção B) e correção dos registros de `role`

> Fases **PF1** e **PF2** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)

## Decisão

- **`role`** = tipo de conta, o que a pessoa pode fazer por si: `TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`.
- **`service`** = escopo de produto (`PANIC`, `HEALTH`, `BOTH`), **obrigatório** para `TITULAR` e `OPERADOR`, **nulo** para os demais.
- **Relações** (ser contato de alguém, cuidar de alguém) ficam nas tabelas de vínculo, nunca no `role`.
- `supportOnly` deixa de existir (PF6.P2).

Motivo de não fundir `service` no `role` (opção A): `service` é um segundo eixo usado em regras de evento (`clampEventTypeToService`), SOS (`patientServiceForSos`), SIGS (`serviceRequiresSigs`), ramo do operador e elegibilidade de cuidador. Mantê-lo separado evita multiplicar papéis a cada serviço novo.

## Schema alvo (`User`)

```prisma
enum UserRole {
  TITULAR
  CONTATO
  CUIDADOR
  OPERADOR
  ADMIN_MASTER
}

enum UserService {
  PANIC
  HEALTH
  BOTH
}

model User {
  // ...
  role    UserRole     @default(TITULAR)
  service UserService?
  // supportOnly removido em PF6.P2
}
```

Restrição (SQL na migration, Prisma não gera `CHECK`):

```sql
ALTER TABLE "User"
  ADD CONSTRAINT user_role_service_ck CHECK (
    (role IN ('TITULAR', 'OPERADOR') AND service IS NOT NULL)
    OR (role IN ('CONTATO', 'CUIDADOR', 'ADMIN_MASTER') AND service IS NULL)
  ) NOT VALID;
-- após PF2.P4:
ALTER TABLE "User" VALIDATE CONSTRAINT user_role_service_ck;
```

## Inventário (PF1.P1 — read-only no VM067)

```sql
-- 1. Combinações atuais
SELECT role, service, support_only, registration_source, account_status, active, count(*)
FROM "User" GROUP BY 1,2,3,4,5,6 ORDER BY 1,2,3;

-- 2. Conta de apoio que também age como titular (conflito)
SELECT count(*) FROM "User" u
WHERE u.role = 'USER' AND u.support_only
  AND (EXISTS (SELECT 1 FROM "EmergencyContact" e WHERE e.user_id = u.id AND e.left_at IS NULL)
       OR EXISTS (SELECT 1 FROM "PanicEvent" p WHERE p.user_id = u.id));

-- 3. INVITED sem device nem pânico e sem supportOnly (heurística atual do portal)
SELECT count(*) FROM "User" u
WHERE u.role = 'USER' AND NOT u.support_only AND u.registration_source = 'INVITED'
  AND NOT EXISTS (SELECT 1 FROM "Device" d WHERE d.user_id = u.id)
  AND NOT EXISTS (SELECT 1 FROM "PanicEvent" p WHERE p.user_id = u.id);

-- 4. ADMIN sem service válido ou com supportOnly legado
SELECT service, support_only, count(*) FROM "User" WHERE role = 'ADMIN' GROUP BY 1,2;

-- 5. Cuidador com service diferente de HEALTH ou sem CaregiverProfile
SELECT u.service, (c.id IS NULL) AS sem_perfil, count(*)
FROM "User" u LEFT JOIN "CaregiverProfile" c ON c.user_id = u.id
WHERE u.role = 'CUIDADOR' GROUP BY 1,2;

-- 6. Vínculos problemáticos
SELECT
  count(*) FILTER (WHERE contact_user_id IS NULL)             AS sem_user,
  count(*) FILTER (WHERE contact_user_id = user_id)           AS auto_vinculo,
  count(*) FILTER (WHERE left_at IS NOT NULL)                 AS encerrados
FROM "EmergencyContact";
SELECT user_id, contact_user_id, count(*) FROM "EmergencyContact"
WHERE left_at IS NULL AND contact_user_id IS NOT NULL
GROUP BY 1,2 HAVING count(*) > 1;
```

Registrar aqui só as contagens (sem nome, CPF, e-mail ou telefone).

| Consulta | Resultado (PF1.P1) |
|----------|--------------------|
| 1 | — |
| 2 | — |
| 3 | — |
| 4 | — |
| 5 | — |
| 6 | — |

## Mapeamento dos registros (PF2.P4)

| Hoje | Condição | Novo `role` | Novo `service` |
|------|----------|-------------|----------------|
| `USER` | `support_only = false` | `TITULAR` | `service` atual (`PANIC` se nulo/inválido) |
| `USER` | `support_only = true` | `CONTATO` | nulo |
| `CUIDADOR` | — | `CUIDADOR` | nulo |
| `ADMIN` | `service` ∈ PANIC/HEALTH/BOTH | `OPERADOR` | `service` atual |
| `ADMIN` | `service` inválido, `support_only = true` | `OPERADOR` | `HEALTH` (regra legada `getAdminBranch`) |
| `ADMIN` | `service` inválido, `support_only = false` | `OPERADOR` | `PANIC` |
| `ADMIN_MASTER` | — | `ADMIN_MASTER` | nulo |

## Casos de revisão (PF1.P2 — decisão do PO)

| Grupo | Consulta | Proposta | Decisão PO |
|-------|----------|----------|------------|
| Apoio com contatos próprios ou pânico | 2 | `TITULAR` (preserva pânico); vínculos como alvo continuam | — |
| `INVITED` sem device/pânico e sem `supportOnly` | 3 | `CONTATO` se for alvo de vínculo ativo; senão `TITULAR` | — |
| Cuidador sem `CaregiverProfile` | 5 | criar perfil `active` ou rebaixar a `TITULAR` saúde | — |

## Script (esqueleto)

```sql
BEGIN;
-- CSV pré: \copy (SELECT id, role, service, support_only FROM "User") TO 'pre.csv' CSV HEADER  (rodar do Windows, não gravar no VM067)
UPDATE "User" SET role = 'CONTATO', service = NULL WHERE role = 'USER' AND support_only;
UPDATE "User" SET role = 'TITULAR', service = COALESCE(NULLIF(service,''), 'PANIC') WHERE role = 'USER';
UPDATE "User" SET role = 'OPERADOR',
  service = CASE WHEN service IN ('PANIC','HEALTH','BOTH') THEN service
                 WHEN support_only THEN 'HEALTH' ELSE 'PANIC' END
  WHERE role = 'ADMIN';
UPDATE "User" SET service = NULL WHERE role IN ('CUIDADOR','ADMIN_MASTER');
-- aplicar decisões da tabela de revisão antes do COMMIT
COMMIT;
```

Reversão: reaplicar `pre.csv` (id → role, service, support_only) com o `CHECK` desativado.

## Pontos de código a trocar (PF2.P1/P3)

| Área | Arquivos |
|------|----------|
| Constantes e guard | `auth/auth.constants.ts`, `auth/roles.guard.ts`, todos os `@Roles('ADMIN', …)` |
| Escopo admin | `admin/admin-scope.ts` (+ spec), `web/src/admin/permissions.ts`, `web/src/lib/titular-profile.ts` |
| Perfil web/portal | `auth/web-profile.ts` (`isTitular = role === 'TITULAR'`, `isContact = role === 'CONTATO' \|\| vínculo ativo`) |
| Cadastro | `auth/auth.service.ts` (`register`, `panicSignupStartsActive`, `normalizeContactCpfs`), DTOs `register`/`create-user`/`update-user`/`update-account-status` |
| Usuários | `users/users.service.ts`, `users/users.controller.ts` |
| Eventos | `panic-events/panic-events.service.ts` (bloqueio por `CONTATO`/`CUIDADOR`) |
| Cuidador | `caregivers/*.ts` (`listTitularOptions`, `assertCaregiverAdmin`) |
| Mobile | `lib/user-profile.ts`, `app/(tabs)/_layout.tsx`, `index.tsx`, `contacts.tsx`, `profile.tsx`, `lib/alert-poll-policy.ts`, `app/register.tsx` |
| Web | `admin-users-page.tsx`, `pending-users-page.tsx`, `admin-data-page.tsx`, `admin-access-page.tsx`, `route-guards.tsx`, fixtures Storybook |

## Compatibilidade de API (até PF6.P1)

`GET /users/me` devolve, além de `role` novo:

- `supportOnly: role === 'CONTATO'`
- `legacyRole`: `TITULAR`/`CONTATO` → `USER`; `OPERADOR` → `ADMIN`; demais iguais

APKs antigos só leem `supportOnly`, `service` e `role === 'CUIDADOR'` (`lib/user-profile.ts`), então continuam funcionando.
