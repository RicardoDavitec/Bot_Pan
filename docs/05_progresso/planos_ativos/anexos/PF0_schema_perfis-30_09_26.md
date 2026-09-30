# Anexo PF0 — Schema final, módulo de perfil, regras e UAT

> Fases **PF0**, **PF1**, **PF2** e roteiro de **PF7.P1** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)
> Revisão 30/09/2026: base atual é simulacro; schema entra de uma vez com reset e seed.

## Decisão de modelo

- **`role`** = tipo de conta: `TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`.
- **`service`** = escopo de produto (`PANIC`, `HEALTH`, `BOTH`), obrigatório para `TITULAR` e `OPERADOR`, nulo para os demais.
- **`contact`** = papel agregável: pode ser alvo de vínculo `EmergencyContact`. Qualquer perfil pode ter; `CONTATO` sempre tem.
- Relações (de quem sou contato, de quem sou cuidador) ficam nas tabelas de vínculo.

`service` não foi fundido no `role` porque é um segundo eixo usado em tipo de evento, SOS, SIGS, ramo do operador e elegibilidade de cuidador.

## Schema (PF0.P1)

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

enum AccountStatus {
  PENDENTE
  ATIVO
  REJEITADO
  INATIVO
}

model User {
  id                 String        @id @default(uuid())
  name               String
  email              String        @unique
  cpf                String        @unique
  phone              String?
  passwordHash       String        @map("password_hash")
  passwordChangedAt  DateTime      @default(now()) @map("password_changed_at")
  mustChangePassword Boolean       @default(false) @map("must_change_password")
  role               UserRole      @default(TITULAR)
  service            UserService?
  contact            Boolean       @default(false)
  accountStatus      AccountStatus @default(PENDENTE) @map("account_status")
  signupJustification String?      @map("signup_justification")
  registrationSource RegistrationSource @default(SELF_REGISTERED) @map("registration_source")
  // demais campos atuais (endereço, SIGS, sala, createdAt) inalterados
  // removidos: supportOnly, active
}
```

`RegistrationSource`: remover `INVITED` (nenhum fluxo cria conta em nome de terceiros). Ficam `ASSISTED_PANEL`, `SELF_REGISTERED`, `OPEN_APP`.

Restrições (SQL na migration):

```sql
ALTER TABLE "User" ADD CONSTRAINT user_role_service_ck CHECK (
  (role IN ('TITULAR','OPERADOR') AND service IS NOT NULL)
  OR (role IN ('CONTATO','CUIDADOR','ADMIN_MASTER') AND service IS NULL)
);
ALTER TABLE "User" ADD CONSTRAINT user_contato_contact_ck CHECK (
  role <> 'CONTATO' OR contact = true
);
```

Outras tabelas na mesma migration (detalhe nos anexos):

| Tabela | Mudança | Anexo |
|--------|---------|-------|
| `EmergencyContact` | vínculo puro, status, `displayName`, sem colunas copiadas | PF3 |
| `ContactInvite` | convite a quem não tem conta | PF3 |
| `ContactSearchLog` | contagem das duas buscas por inclusão | PF3 |
| `VerificationCode` | código SMS de senha | PF4 |
| `AppReleaseDownload` | log de download | PF5 |
| `AppRelease` | `audienceRoles UserRole[]`, `audienceContacts Boolean` no lugar de `targetAudience` | PF5 |
| `DeviceToken` | `userId` FK no lugar de `ownerType`/`ownerId` | PF6 |
| `CaregiverProfile` | remover `active` (estado = `User.accountStatus`) | PF6 |

Migrations antigas: manter o histórico e adicionar uma migration nova; `migrate reset` recria a base.

## Seed (PF0.P2)

| Login (e-mail de teste) | `role` | `service` | `contact` | Situação |
|-------------------------|--------|-----------|-----------|----------|
| `titular.panico@teste` | TITULAR | PANIC | false | 2 contatos ativos, 1 pendente |
| `titular.saude@teste` | TITULAR | HEALTH | false | cuidador vinculado, matrícula SIGS de teste |
| `titular.ambos@teste` | TITULAR | BOTH | **true** | contato de `titular.panico` |
| `contato@teste` | CONTATO | — | true | contato de `titular.panico` e `titular.saude` |
| `contato.pendente@teste` | CONTATO | — | true | convite pendente |
| `cuidador@teste` | CUIDADOR | — | **true** | cuidador de `titular.saude`, contato de `titular.ambos` |
| `operador.panico@teste` | OPERADOR | PANIC | false | — |
| `operador.saude@teste` | OPERADOR | HEALTH | false | — |
| `operador.ambos@teste` | OPERADOR | BOTH | false | — |
| `master@teste` | ADMIN_MASTER | — | false | — |

Mais: um `ContactInvite` sem conta, um vínculo `ENCERRADO`, duas releases (app `vitaguard` para todos; app de teste só para `OPERADOR`). Senhas do seed vêm de `SEED_DEFAULT_PASSWORD` no `.env` de homolog, nunca no repositório.

## Reset no VM067 (PF0.P3)

Bot_Pan (SSH, no clone do servidor):

```bash
git pull
docker compose exec backend npx prisma migrate reset --force   # roda o seed
```

SAMU (base de teste, psql no container do banco SAMU):

```sql
UPDATE "Attendance" SET bot_pan_event_id = NULL, bot_pan_event_type = NULL
WHERE bot_pan_event_id IS NOT NULL;
UPDATE "AttendanceMessage" SET external_author_id = NULL
WHERE external_author_kind IS NOT NULL;
```

Nomes de coluna conferidos em `samu-operacional/apps/backend/prisma/schema.prisma` (`Attendance.botPanEventId`, `AttendanceMessage.externalAuthorId`). Nenhum código SAMU muda.

## Módulo de perfil (PF1.P1)

Mesma semântica nos três apps:

| Helper | Regra |
|--------|-------|
| `isTitular(u)` | `role = TITULAR` |
| `isContatoOnly(u)` | `role = CONTATO` |
| `canBeContact(u)` | `contact = true` |
| `isCuidador(u)` | `role = CUIDADOR` |
| `isOperador(u)` | `role = OPERADOR` |
| `isMaster(u)` | `role = ADMIN_MASTER` |
| `hasPanic(u)` | titular ou operador com `service` em `PANIC`/`BOTH` |
| `hasHealth(u)` | titular ou operador com `service` em `HEALTH`/`BOTH` |
| `canTriggerOwnAlert(u)` | `isTitular(u)` (tipo limitado por `service`) |
| `sosPatientOptions(u)` | ele mesmo se titular + titulares com vínculo `ATIVO` em que é contato + titulares saúde de que é cuidador |

## Regras de emergência (PF1.P3–P5)

| Situação | Regra |
|----------|-------|
| Alerta próprio (pânico/saúde) | só `TITULAR`; `contact` não interfere |
| Notificação de alerta | push, SMS, voz, sala: só vínculos `ATIVO`; telefone de `contactUser.phone` |
| SOS com uma opção de paciente | segue direto |
| SOS com mais de uma opção | `patientBotPanUserId` obrigatório; APK pergunta «Para mim / Para <titular>» |
| `authorKind` enviado ao SAMU | `USER` se paciente = solicitante; `CONTACT` se paciente é titular apoiado (contato ou cuidador); `OPERATOR` para operador/master |

Arquivos: `panic-events.service.ts`, `panic-escalation.worker.ts`, `panic-push-reminder.worker.ts`, `panic-event-room.service.ts`, `integrations/samu/samu-sos.ts`, `samu-sos.service.ts`, `samu-chat.service.ts`.

## Cadastro (PF2)

| Tela | Perfis no listbox | Grava |
|------|-------------------|-------|
| Web «Solicitar cadastro» (`signup-page.tsx`) e APK (`register.tsx`) | Usuário pânico, Usuário saúde, Usuário pânico & saúde, Contato, Cuidador | `role`, `service`, `contact` (Contato ⇒ true), `signupJustification`, `CaregiverProfile` se cuidador |
| Painel usuários/pendentes | os nove perfis + chave «Também é contato» | idem; perfil Contato trava a chave |

Cadastro com `?perfil=CONTATO&convite=<código>` pré-seleciona o perfil e liga o convite (PF3.P2).

## Roteiro de UAT (PF7.P1)

1. Cadastro web e APK de cada um dos cinco perfis públicos, com justificativa; aprovação pelo operador do ramo.
2. Download do APK pelo portal com login; linha em `AppReleaseDownload`; contato não vê app restrito a operador.
3. `titular.panico` busca «contato» por nome (exato e com erro de digitação); terceira busca bloqueada; entrada manual gera convite; convidado se cadastra e aceita.
4. `titular.ambos` (é contato) aciona pânico; `titular.panico` e o contato recebem alerta; vínculo encerrado não recebe.
5. `contato@teste` abre SOS e escolhe `titular.saude`; TARM vê `CNT` e responde no chat; `titular.ambos` abre SOS «para mim» e TARM vê `USR`.
6. `cuidador@teste` abre SOS para `titular.saude`; operador saúde vê no hub.
7. Operador desmarca `contact` de `titular.ambos` e o vínculo é encerrado.
8. Esqueci-a-senha com código SMS; rotação periódica forçada com `PASSWORD_MAX_AGE_DAYS=1`.
