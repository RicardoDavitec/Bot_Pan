# Anexo PF3 — `EmergencyContact` como vínculo puro

> Fase **PF3** · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)

## Papel da tabela

Associação N:N **com atributos** entre um titular (`userId`) e uma conta que o apoia (`contactUserId`). Uma conta `CONTATO` pode apoiar vários titulares; um `TITULAR` também pode ser alvo de vínculo (ser contato de outro titular) sem mudar de `role`.

Atributos que pertencem à **relação** e ficam: status, datas de convite/aceite/encerramento, quem encerrou e por quê, `voiceAlertOptIn`. Atributos que pertencem à **pessoa** (`cpf`, `name`, `phone`, `email`) saem e passam a ser lidos de `contactUser`.

Motivo histórico das colunas copiadas: contato podia existir sem `User` (só SMS). Desde que `contacts.create` passou a criar ou vincular `User` sempre, a cópia só gera divergência (`replicateUserToEmergencyContacts`, SMS priorizando telefone copiado).

## Schema alvo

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
  voiceAlertOptIn Boolean             @default(false) @map("voice_alert_opt_in")
  invitedAt       DateTime            @default(now()) @map("invited_at")
  acceptedAt      DateTime?           @map("accepted_at")
  endedAt         DateTime?           @map("ended_at")
  endedBy         ContactLinkEndedBy? @map("ended_by")
  endReason       String?             @map("end_reason")
  createdAt       DateTime            @default(now()) @map("created_at")

  user        User @relation("OwnerContacts", fields: [userId], references: [id], onDelete: Cascade)
  contactUser User @relation("ContactUser", fields: [contactUserId], references: [id], onDelete: Cascade)

  @@index([contactUserId, status])
  @@index([userId, status])
}
```

```sql
CREATE UNIQUE INDEX emergency_contact_active_uq
  ON "EmergencyContact"(user_id, contact_user_id)
  WHERE status IN ('PENDENTE', 'ATIVO');
ALTER TABLE "EmergencyContact"
  ADD CONSTRAINT emergency_contact_not_self_ck CHECK (user_id <> contact_user_id);
```

Opcional (decisão PO, pode ficar para depois): `priority Int` (ordem de ligação/SMS) e `relationship String` (parentesco).

## Etapas

1. **Expand (PF3.P1):** adicionar colunas novas; copiar `left_at` → `ended_at`, `leave_justification` → `end_reason`, `ended_by = 'CONTATO'` onde `left_at` não é nulo; `status = 'ENCERRADO'` nesses, `ATIVO` nos demais com `contact_user_id`.
2. **Leituras (PF3.P2):** trocar todo `where: { leftAt: null }` por `status: 'ATIVO'` e `select { name, phone, email }` por `contactUser { select { name, phone, email } }`.
3. **Órfãos (PF3.P3):** `contact_user_id IS NULL` → procurar `User` por CPF; achou, preenche; não achou, `status='ENCERRADO'`, `ended_by='SISTEMA'`, `end_reason='orfao_migracao'`. Duplicados ativos: manter o mais antigo, encerrar os outros com `end_reason='duplicado_migracao'`.
4. **Contract (PF6.P3):** remover `cpf`, `name`, `phone`, `email`, `left_at`, `leave_justification`; `contact_user_id` NOT NULL.

## Leituras a migrar (PF3.P2)

| Arquivo | Uso |
|---------|-----|
| `panic-events/panic-events.service.ts` | `notifyEmergencyContacts` (remove resolução por CPF/e-mail), bloqueio de pânico, reconhecimento, sala |
| `notifications/panic-escalation.worker.ts` | SMS (linha ~177, **sem filtro hoje**) e voz (linha ~325) |
| `notifications/panic-push-reminder.worker.ts` | lembrete push |
| `panic-events/panic-event-room.service.ts` | participantes da sala |
| `integrations/samu/samu-sos.service.ts`, `samu-chat.service.ts` | solicitante `CONTACT` |
| `device-tokens/device-tokens.service.ts` | tokens `ownerType='CONTACT'` (removidos em PF6.P3) |
| `caregivers/caregiver-marketplace.service.ts` | contato de titular saúde buscando cuidador |
| `users/users.service.ts` | permissões de sala para conta de apoio |
| `auth/web-profile.ts`, `auth/auth.service.ts` | `isContact`, `linkEmergencyContactsFromCpfs` |
| `contacts/contacts.service.ts` | CRUD, `findPeersForContactUser`, `leaveAsContact` |

## API de contatos (alvo)

| Rota | Quem | Comportamento |
|------|------|---------------|
| `POST /contacts` | titular | cria vínculo `PENDENTE` + convite (PF4.P2); corpo: CPF, nome, telefone, e-mail só para conta nova |
| `GET /contacts` | titular | vínculos `PENDENTE` e `ATIVO` com dados de `contactUser` |
| `DELETE /contacts/:id` | titular | `ENCERRADO`, `ended_by='TITULAR'` + `AuditLog` |
| `POST /contacts/:id/resend-invite` | titular | novo token, invalida o anterior; throttle |
| `GET /contacts/invites` | contato | convites pendentes para a conta logada |
| `POST /contacts/invites/:id/accept` \| `decline` | contato | `ATIVO` ou `ENCERRADO` (`ended_by='CONTATO'`) |
| `POST /contacts/leave-as-contact/:id` | contato | mantém; grava nos campos novos |
| `GET /contacts/peers` | contato | só `ATIVO`; dados conforme PF3.P5 |
| `GET /contacts/lookup-by-cpf/:cpf` | titular | `{ exists, nameMasked }` (PF0.P3) |
| `POST /contacts/for-user/:userId` | operador | idem titular, `AuditLog` com ator |

`contactUserId` explícito no corpo deixa de ser aceito do APK (só operador, se o PO quiser).
