# Anexo F2.S60 — Schema final, módulo de perfil, regras e UAT

> Fases **F2.S60**, **F2.S61**, **F2.S62** e roteiro de **F2.S67.P1** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)
> Revisão 30/09/2026: base atual é simulacro; schema entra de uma vez com `migrate deploy` e seed (reset inviável — § Implementação F2.S60.P1).

## Decisão de modelo

- **`role`** = tipo de conta: `TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`, `ADMIN_MASTER`.
- **`service`** = escopo de produto (`PANIC`, `HEALTH`, `BOTH`), obrigatório para `TITULAR` e `OPERADOR`, nulo para os demais.
- **`contact`** = papel agregável: pode ser alvo de vínculo `EmergencyContact`. Qualquer perfil pode ter; `CONTATO` sempre tem.
- Relações (de quem sou contato, de quem sou cuidador) ficam nas tabelas de vínculo.

`service` não foi fundido no `role` porque é um segundo eixo usado em tipo de evento, SOS, SIGS, ramo do operador e elegibilidade de cuidador.

## Schema (F2.S60.P1)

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
| `EmergencyContact` | vínculo puro, status, `displayName`, sem colunas copiadas | F2.S63 |
| `ContactInvite` | convite a quem não tem conta | F2.S63 |
| `ContactSearchLog` | contagem das duas buscas por inclusão | F2.S63 |
| `VerificationCode` | código SMS de senha | F2.S64 |
| `AppReleaseDownload` | log de download | F2.S65 |
| `AppRelease` | `audienceRoles UserRole[]`, `audienceContacts Boolean` no lugar de `targetAudience` | F2.S65 |
| `DeviceToken` | `userId` FK no lugar de `ownerType`/`ownerId` | F2.S66 |
| `CaregiverProfile` | remover `active` (estado = `User.accountStatus`) | F2.S66 |

Migrations antigas: manter o histórico e adicionar uma migration nova (`20260930090000_pf0_perfis_opcao_b`).

### Implementação F2.S60.P1 (30/09/2026) — desvios e decisões

- `AccountStatus` em inglês (`PENDING`/`ACTIVE`/`REJECTED`/`INACTIVE`), como já existia; `INACTIVE` substitui `User.active`.
- **`migrate deploy`, não `migrate reset`:** a migration init (`00000000000000_init`) é dump `pg_dump` com `\restrict`, `SET transaction_timeout` (só PG17; servidor é PG15), `OWNER TO botpan` e `set_config('search_path','',false)` — `reset` numa base vazia falha. Migrations aplicadas não são editadas.
- **Reparo de drift idempotente** no topo da migration F2.S60: o banco do VM067 tem `User.account_status`, `PanicEvent.samu_*`, `PanicEventAcknowledge` e nomes de índice que nenhuma migration criava (`db push` antigo). Blocos `IF NOT EXISTS`/`IF EXISTS` tornam a migration válida tanto no servidor quanto numa base nova.
- Conversão no lugar dos dados de teste: `ADMIN`→`OPERADOR`; `USER`+`support_only`→`CONTATO` (`contact = true`); `USER`→`TITULAR`; `active = false`→`INACTIVE`; `INVITED`→`SELF_REGISTERED`. Apaga só `DeviceToken` (reregistro no login) e `EmergencyContact` (vínculos recriados por convite/seed). Usuários e `PanicEvent` mantêm IDs.
- Validado em PGlite (PG17 em memória): legado + F2.S60 aplicados, `prisma migrate diff` banco → schema vazio, CHECKs e único parcial recusando casos inválidos, busca `pg_trgm` com `f_unaccent_lower`.
- **Antecipado de fases seguintes (backend):** módulo `auth/profile.ts` (F2.S61.P1 backend), pânico só por perfil (F2.S61.P3), notificações/workers só `ATIVO` (F2.S61.P4), SOS com paciente explícito e `authorKind` (F2.S61.P5 backend), aceite mínimo de convite `POST /contacts/invites/:id/accept` (F2.S63.P3 backend).
- **Compatibilidade temporária (remover em F2.S66):** API devolve `supportOnly`/`active` derivados; DTOs aceitam `supportOnly`, `active`, `profileType = USER`, `DeviceToken.ownerType = USER`; `AppRelease.targetAudience` traduzido de/para `audienceRoles`/`audienceContacts`. Mantém web e APK atuais funcionando até PF2.

## Seed (F2.S60.P2)

Perfis de teste só com `SEED_TEST_PROFILES=true` **e** `SEED_DEFAULT_PASSWORD` no `.env` de homolog (senha nunca no repositório). CPF `900000000NN`, celular `169900000NN`, Franca/SP. Seed idempotente (upsert por e-mail; vínculos recriados).

| Login (e-mail de teste) | `role` | `service` | `contact` | Situação |
|-------------------------|--------|-----------|-----------|----------|
| `titular.panico@bot-pan.teste` | TITULAR | PANIC | false | 2 contatos ativos, 1 pendente |
| `titular.saude@bot-pan.teste` | TITULAR | HEALTH | false | cuidador vinculado, SIGS 900001, 1 vínculo encerrado |
| `titular.ambos@bot-pan.teste` | TITULAR | BOTH | **true** | contato de `titular.panico`, SIGS 900002 |
| `contato@bot-pan.teste` | CONTATO | — | true | contato de `titular.panico` e `titular.saude` |
| `contato.pendente@bot-pan.teste` | CONTATO | — | true | convite pendente de `titular.panico` |
| `cuidador@bot-pan.teste` | CUIDADOR | — | **true** | cuidador de `titular.saude`, contato de `titular.ambos` |
| `operador.panico@bot-pan.teste` | OPERADOR | PANIC | false | — |
| `operador.saude@bot-pan.teste` | OPERADOR | HEALTH | false | — |
| `operador.ambos@bot-pan.teste` | OPERADOR | BOTH | false | — |
| `master@bot-pan.teste` | ADMIN_MASTER | — | false | — |

Mais: `ContactInvite` `TESTE1` sem conta e um vínculo `ENCERRADO`. **Releases não entram no seed:** os artefatos APK reais são publicados pelo painel (F2.S65 testa público-alvo).

## Deploy no VM067 (F2.S60.P3)

Bot_Pan (SSH, no clone do servidor), com `SEED_DEFAULT_PASSWORD=<senha>` no `.env` da raiz:

```bash
./scripts/deploy-pf0-perfis.sh
```

O script faz `git pull`, gera a imagem `builder` (a imagem final não tem prisma CLI, `ts-node` nem `jest`), aborta se `migrate status` mostrar a init pendente (base sem baseline), roda `migrate deploy`, seed (`SEED_TEST_PROFILES=true`) e `jest` na rede do Postgres, e só então sobe o backend novo e chama `/health` (porta 3690).

SAMU: como a base Bot_Pan **não** é recriada, `bot_pan_event_id` e `external_author_id` continuam apontando para IDs válidos. Limpeza só se a base Bot_Pan for recriada no futuro (psql no banco SAMU de teste):

```sql
UPDATE attendances SET bot_pan_event_id = NULL, bot_pan_event_type = NULL
WHERE bot_pan_event_id IS NOT NULL;
UPDATE attendance_messages SET external_author_id = NULL
WHERE external_author_kind IS NOT NULL;
```

Tabelas conferidas em `samu-operacional/apps/backend/prisma/schema.prisma` (`@@map("attendances")`, `@@map("attendance_messages")`). Nenhum código SAMU muda.

## Módulo de perfil (F2.S61.P1)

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

## Regras de emergência (F2.S61.P3–P5)

| Situação | Regra |
|----------|-------|
| Alerta próprio (pânico/saúde) | só `TITULAR`; `contact` não interfere |
| Notificação de alerta | push, SMS, voz, sala: só vínculos `ATIVO`; telefone de `contactUser.phone` |
| SOS com uma opção de paciente | segue direto |
| SOS com mais de uma opção | `patientBotPanUserId` obrigatório; APK pergunta «Para mim / Para <titular>» |
| `authorKind` enviado ao SAMU | `USER` se paciente = solicitante; `CONTACT` se paciente é titular apoiado (contato ou cuidador); `OPERATOR` para operador/master |

Arquivos: `panic-events.service.ts`, `panic-escalation.worker.ts`, `panic-push-reminder.worker.ts`, `panic-event-room.service.ts`, `integrations/samu/samu-sos.ts`, `samu-sos.service.ts`, `samu-chat.service.ts`.

## Cadastro (F2.S62)

| Tela | Perfis no listbox | Grava |
|------|-------------------|-------|
| Web «Solicitar cadastro» (`signup-page.tsx`) e APK (`register.tsx`) | Usuário pânico, Usuário saúde, Usuário pânico & saúde, Contato, Cuidador | `role`, `service`, `contact` (Contato ⇒ true), `signupJustification`, `CaregiverProfile` se cuidador |
| Painel usuários/pendentes | os nove perfis + chave «Também é contato» | idem; perfil Contato trava a chave |

Cadastro com `?perfil=CONTATO&convite=<código>` pré-seleciona o perfil e liga o convite (F2.S63.P2).

## Roteiro de UAT (F2.S67.P1)

1. Cadastro web e APK de cada um dos cinco perfis públicos, com justificativa; aprovação pelo operador do ramo.
2. Download do APK pelo portal com login; linha em `AppReleaseDownload`; contato não vê app restrito a operador.
3. `titular.panico` busca «contato» por nome (exato e com erro de digitação); terceira busca bloqueada; entrada manual gera convite; convidado se cadastra e aceita.
4. `titular.ambos` (é contato) aciona pânico; `titular.panico` e o contato recebem alerta; vínculo encerrado não recebe.
5. `contato@teste` abre SOS e escolhe `titular.saude`; TARM vê `CNT` e responde no chat; `titular.ambos` abre SOS «para mim» e TARM vê `USR`.
6. `cuidador@teste` abre SOS para `titular.saude`; operador saúde vê no hub.
7. Operador desmarca `contact` de `titular.ambos` e o vínculo é encerrado.
8. Esqueci-a-senha com código SMS; rotação periódica forçada com `PASSWORD_MAX_AGE_DAYS=1`.

### Checklist do UAT geral (F2.S67.P1, preparado 30/09/2026)

Pré-requisitos: `./scripts/deploy-pf-geral.sh` no VM067 sem `FALHA`; APK **2.24 (vc65)** publicado no Centro de Distribuição e instalado em todos os aparelhos; seed com `SEED_TEST_PROFILES=true` (logins `@bot-pan.teste` acima).

| # | Cenário | Resultado esperado | OK |
|---|---------|--------------------|----|
| 0 | APK 2.23 (vc64) abre com a 2.24 publicada | Modal de atualização comum; após instalar a 2.24, sem modal | [ ] |
| 0b | `APP_MIN_SUPPORTED_BUILD=66` no `.env` + `up backend`, abrir a 2.24 | «Atualizacao obrigatoria» sem «Agora nao»; voltar o valor depois | [ ] |
| 1 | Cadastro web e APK: pânico, saúde, ambos, Contato, Cuidador (com justificativa) | Chegam em Pendentes com perfil pedido e justificativa; titular pânico entra ativo só se a auto-aprovação estiver ligada | [ ] |
| 2 | Publicar APK só para Operadores; logar como `contato@` no portal | Contato não vê a release; `operador.saude@` vê; coluna «Público» mostra «Operadores» | [ ] |
| 2b | Download com linha em `AppReleaseDownload` | **Depende do F2.S65.P1** (não entra neste UAT) | — |
| 3 | `titular.panico` busca por nome (exato e com erro); 3ª busca | Até 5 nomes + município, sem CPF/telefone; 3ª → bloqueio (429) e só entrada manual | [ ] |
| 3b | Entrada manual de quem não tem conta → cadastro pelo link → aceite na aba «Apoio» | Convite SMS/e-mail; vínculo `PENDENTE` após cadastro; `ATIVO` após aceite | [ ] |
| 4 | `titular.ambos` (é contato) aciona pânico | Botão liberado; `cuidador@` (contato de `titular.ambos`) recebe; vínculo encerrado/pendente não recebe | [ ] |
| 5 | `contato@` abre SOS e escolhe `titular.saude` | TARM vê prefixo `CNT` e responde no chat | [ ] |
| 5b | `titular.ambos` abre SOS «para mim» | TARM vê `USR` | [ ] |
| 6 | `cuidador@` abre SOS para `titular.saude` | `CNT`; operador saúde vê no hub | [ ] |
| 7 | Operador desmarca «Também é contato» de `titular.ambos` | Vínculo com `titular.panico` vira `ENCERRADO` (`endedBy OPERADOR`) | [ ] |
| 7b | `cuidador@` › Perfil › «Deixar de ser contato» (motivo) | Vínculos encerrados (`endedBy CONTATO`); `contato@` não tem a opção | [ ] |
| 8 | Esqueci-a-senha (e-mail ou CPF) com código SMS | Nova senha entra; sessões antigas caem; conta `INACTIVE` volta ativa | [ ] |
| 8b | `PASSWORD_MAX_AGE_DAYS=1` + usuário com senha antiga | Login leva à troca; outras rotas → 403 `PASSWORD_CHANGE_REQUIRED` | [ ] |
| 8c | Painel › Usuários › «Forçar troca de senha» | Próximo acesso (web/APK) vai direto para a troca | [ ] |
| 9 | Operador pânico tenta editar titular saúde | Bloqueado (escopo por `service`) | [ ] |

Falha em qualquer linha: registrar em `docs/03-compilacao/` e abrir item no plano vigente antes do PF7.P3.
