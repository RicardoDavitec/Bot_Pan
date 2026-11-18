# Anexo F2.S63 — Vínculo de contato com papel agregável

> Fase **F2.S63** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)
> Revisão 30/09/2026: qualquer perfil pode ser contato (`User.contact`); busca por nome em toda a base; entrada manual com convite. Aceite do convite liga `contact = true`.

## Papel da tabela

`EmergencyContact` é a associação N:N titular ↔ usuário que o apoia. Pode apontar para qualquer usuário enquanto `PENDENTE`; só fica `ATIVO` com o aceite do convidado, que liga `contact = true` nele. Guarda apenas atributos da relação; dados pessoais vêm de `contactUser`.

| Pode ser titular do vínculo (`userId`) | Pode ser alvo (`contactUserId`) |
|----------------------------------------|---------------------------------|
| `TITULAR` | qualquer `role` (inclusive outro titular, cuidador, operador); `ATIVO` exige `contact = true`, ligado no aceite |

## Schema

```prisma
enum ContactLinkStatus {
  PENDENTE
  ATIVO
  ENCERRADO
}

enum ContactLinkEndedBy {
  CONTATO
  TITULAR
  OPERADOR
  SISTEMA
}

model EmergencyContact {
  id              String              @id @default(uuid())
  userId          String              @map("user_id")
  contactUserId   String              @map("contact_user_id")
  status          ContactLinkStatus   @default(PENDENTE)
  displayName     String?             @map("display_name")   // apelido do titular: «Mãe», «Vizinho»
  voiceAlertOptIn Boolean             @default(false) @map("voice_alert_opt_in")
  invitedAt       DateTime            @default(now()) @map("invited_at")
  acceptedAt      DateTime?           @map("accepted_at")
  endedAt         DateTime?           @map("ended_at")
  endedBy         ContactLinkEndedBy? @map("ended_by")
  endReason       String?             @map("end_reason")

  user        User @relation("OwnerContacts", fields: [userId], references: [id], onDelete: Cascade)
  contactUser User @relation("ContactUser", fields: [contactUserId], references: [id], onDelete: Cascade)

  @@index([contactUserId, status])
  @@index([userId, status])
}

model ContactInvite {
  id          String    @id @default(uuid())
  ownerUserId String    @map("owner_user_id")
  name        String
  phone       String
  email       String?
  cpf         String?
  code        String    @unique            // curto, vai no link do convite
  expiresAt   DateTime  @map("expires_at") // 7 dias
  consumedAt  DateTime? @map("consumed_at")
  linkId      String?   @unique @map("link_id")
  createdAt   DateTime  @default(now()) @map("created_at")
}

model ContactSearchLog {
  id          String   @id @default(uuid())
  ownerUserId String   @map("owner_user_id")
  query       String
  resultCount Int      @map("result_count")
  createdAt   DateTime @default(now()) @map("created_at")

  @@index([ownerUserId, createdAt])
}
```

```sql
CREATE UNIQUE INDEX emergency_contact_active_uq
  ON "EmergencyContact"(user_id, contact_user_id) WHERE status IN ('PENDENTE','ATIVO');
ALTER TABLE "EmergencyContact" ADD CONSTRAINT emergency_contact_not_self_ck CHECK (user_id <> contact_user_id);
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE INDEX user_name_trgm_idx ON "User" USING gin (unaccent(lower(name)) gin_trgm_ops);
```

Se `unaccent` não for `IMMUTABLE` no Postgres do VM067, criar a função wrapper `f_unaccent` imutável e indexar por ela.

## Busca por nome (F2.S63.P1)

`GET /contacts/search?name=<texto>` (titular autenticado):

1. Validação: pelo menos 2 palavras ou 5 letras.
2. Contagem: se já houver 2 registros em `ContactSearchLog` do titular nos últimos 15 min → 429 «Limite de buscas; use a entrada manual».
3. Universo: **toda a base** com `accountStatus = ATIVO` (com ou sem `contact`), exceto o próprio titular e quem já tem vínculo `PENDENTE`/`ATIVO` com ele. Quem ainda não é contato pode ser convidado pela primeira vez.
4. Exato: `f_unaccent(lower(name)) = f_unaccent(lower(:q))`. Se houver, devolve só esses.
5. Senão, similar: `similarity(...) >= CONTACT_SEARCH_MIN_SIMILARITY` (padrão 0,4), ordenado por similaridade, até 5.
6. Resposta: `{ id, name, city }`. Nunca CPF, telefone ou e-mail.
7. Grava `ContactSearchLog`.

Depois da escolha, `GET /contacts/search/:id/preview` devolve nome, celular e e-mail do escolhido para preencher o formulário (e registra em `AuditLog` que o titular X importou dados de Y).

## Inclusão (F2.S63.P2)

Formulário no APK: nome, celular, e-mail, CPF (opcional), apelido. Campos importados da busca podem ser editados.

| Caso | O que acontece |
|------|----------------|
| Veio da busca e os dados não foram alterados | `POST /contacts { contactUserId, displayName }` → vínculo `PENDENTE`, push ao convidado (com ou sem `contact`); aceite liga `contact = true` |
| Veio da busca e o titular alterou nome, celular ou e-mail | O cadastro do outro usuário **não** é alterado (é dele). O apelido vai em `displayName`; celular/e-mail diferentes geram aviso «o contato usa outro número; confirme com ele» |
| Entrada manual de quem não tem conta | `POST /contacts/invite { name, phone, email?, cpf?, displayName }` → `ContactInvite` + SMS e e-mail com link `/signup?perfil=CONTATO&convite=<code>` |
| Entrada manual de celular/CPF que já pertence a uma conta (qualquer `contact`) | Vínculo `PENDENTE` com essa conta + push (sem revelar ao titular que a conta existe além do nome já digitado); aceite liga `contact = true` |

Quando alguém se cadastra (qualquer perfil) com `convite=<code>` válido ou com o mesmo celular/CPF de um convite aberto: convite consumido, vínculo `PENDENTE` criado.

## Aceite e encerramento (F2.S63.P3/P4)

- APK, aba «Convites»: aceitar → `contact = true` (se ainda não era), vínculo `ATIVO`, `acceptedAt`; recusar → `ENCERRADO`, `endedBy = CONTATO`.
- Encerrar: titular (`TITULAR`), contato (`CONTATO`, com motivo) ou operador (`OPERADOR`). Sempre `AuditLog`. Nunca `DELETE`.
- Retirar `contact` (operador, ou o próprio usuário se não for perfil Contato): encerra todos os vínculos `PENDENTE`/`ATIVO` em que é alvo, `endedBy` de quem retirou.
- Perfil Contato que fica sem nenhum vínculo continua ativo (pode ser convidado de novo).

## API

| Rota | Quem | Comportamento |
|------|------|---------------|
| `GET /contacts/search` | titular | busca por nome (acima) |
| `GET /contacts/search/:id/preview` | titular | dados para o formulário, após escolha |
| `POST /contacts` | titular | vínculo `PENDENTE` com qualquer usuário ativo |
| `POST /contacts/invite` | titular | convite a quem não tem conta |
| `POST /contacts/invite/:id/resend` | titular | reenvio (1 por hora) |
| `GET /contacts` | titular | vínculos `PENDENTE`/`ATIVO` + convites abertos |
| `DELETE /contacts/:id` | titular | encerra (`TITULAR`) |
| `GET /contacts/invites` | usuário com convites | pendentes para ele |
| `POST /contacts/invites/:id/accept` \| `decline` | idem | aceite/recusa |
| `GET /contacts/supporting` | `contact = true` | titulares que apoia (substitui `my-support-links`) |
| `POST /contacts/supporting/:id/leave` | idem | encerra com motivo (substitui `leave-as-contact`) |
| `GET /contacts/peers` | idem | co-contatos, só `ATIVO`, só nome (telefone: decisão PO) |
| `POST /contacts/for-user/:userId` | operador | idem titular, `AuditLog` com ator |

Removidas: `GET /contacts/lookup-by-cpf/:cpf`, `contactUserId` livre no corpo vindo do APK.

## Leituras a trocar

`panic-events.service.ts` (notificação sem resolução por CPF/e-mail), `panic-escalation.worker.ts`, `panic-push-reminder.worker.ts`, `panic-event-room.service.ts`, `samu-sos.service.ts`, `samu-chat.service.ts`, `caregiver-marketplace.service.ts`, `users.service.ts` (sala), `web-profile.ts`, `auth.service.ts` (`linkEmergencyContactsFromCpfs` removido; cadastro do titular não cria vínculos por CPF — contatos entram por F2.S63).
