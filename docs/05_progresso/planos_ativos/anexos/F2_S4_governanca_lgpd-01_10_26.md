# F2.S4 - Onda 3 - Governanca, privacidade e LGPD

> Achados: SUG-028, SUG-007, SUG-012, SUG-022, SUG-023, SUG-024

---

## F2.S4.P1 - SUG-028 - Contato novo recebe o arquivo historico completo da vitima

**Severidade:** CRITICA · **Evidencia:** `findContactReceived` em `panic-events.service.ts`

```ts
return this.prisma.panicEvent.findMany({
  where: { userId: { in: ownerIds } },   // sem filtro de data
  select: panicEventSelectWithUser,       // inclui cpf e email
});
```

Tres problemas somados:

**1. Retroatividade total.** Contato aceito **hoje** ve **todos** os eventos desde sempre, com
`locationTrail` completo: o historico de deslocamentos da vitima em cada crise, os enderecos onde ela se
escondeu e o audio de cada acionamento. Em violencia domestica, um agressor que consiga ser aceito como
contato (reconciliacao, pressao, engenharia social, familiar que toma o lado dele) recebe **um dossie de
rota de fuga**.

**2. Vazamento de CPF.** `panicEventSelectWithUser` inclui `cpf: true`. Contato nenhum precisa de CPF para
socorrer - viola minimizacao (LGPD, Art. 6o, III).

**3. Sem paginacao.** Titular com 300 eventos gera resposta gigante no celular do contato.

### Correcao

```ts
// apps/backend/src/panic-events/panic-events.service.ts

/** SUG-028: payload destinado a CONTATO. Sem cpf, sem email. */
const contactFacingSelect = {
  ...panicEventSelect,
  user: { select: { id: true, name: true, phone: true } },
} as const;

private async findContactReceived(contactUserId: string, take = 50) {
  const vinculos = await this.prisma.emergencyContact.findMany({
    where: { contactUserId, status: 'ATIVO' },
    select: { userId: true, createdAt: true, acceptedAt: true },
  });
  if (vinculos.length === 0) return [];

  return this.prisma.panicEvent.findMany({
    where: {
      OR: vinculos.map(v => ({
        userId: v.userId,
        // RN-041: somente eventos POSTERIORES ao aceite do vinculo
        createdAt: { gte: v.acceptedAt ?? v.createdAt },
      })),
    },
    orderBy: { createdAt: 'desc' },
    take,
    select: contactFacingSelect,
  });
}
```

Aplicar o mesmo marco em `findReceivedOne` e em `getCoContactsForReceivedEvent`:

```ts
const vinculo = await this.prisma.emergencyContact.findFirst({
  where: {
    userId: panicEvent.userId, contactUserId: viewerUserId, status: 'ATIVO',
    OR: [
      { acceptedAt: { lte: panicEvent.createdAt } },
      { acceptedAt: null, createdAt: { lte: panicEvent.createdAt } },
    ],
  },
  select: { id: true },
});
```

**Nova regra para o documento de dominio:**

> **RN-041** - Contato de confianca acessa apenas eventos ocorridos **apos o aceite do seu vinculo**.

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Titular com 3 eventos antigos; aceitar novo contato | Contato ve **0** eventos |
| 2 | Novo acionamento | Contato ve **1** evento |
| 3 | Inspecionar resposta JSON | Sem `cpf`, sem `email` |
| 4 | Titular com 300 eventos | No maximo 50 por pagina |
| 5 | `GET /panic-events/received/:idAntigo` | 404 |

---

## F2.S4.P2 - SUG-007 - `accountStatus @default(ACTIVE)` contradiz o fluxo de moderacao

Existem `PENDING`, `REJECTED`, `signupJustification` e `RegistrationSource.SELF_REGISTERED` - ou seja,
**ha** fluxo de aprovacao. Mas o *default* do banco entrega conta **ativa**. Somado a SUG-029, o vetor e:
auto-cadastro -> conta ativa sem moderacao -> **acionamento de ambulancia municipal**.

```prisma
// apps/backend/prisma/schema.prisma
model User {
  accountStatus AccountStatus @default(PENDING)   // SUG-007
  approvedById  String?
  approvedAt    DateTime?
  rejectedReason String?
}
```

```ts
// apps/backend/src/users/users.service.ts
/** ACTIVE imediato SO em cadastro assistido por servidor identificado. */
private statusInicial(source: RegistrationSource, actor?: ProfileUser) {
  if (source === 'ASSISTED_PANEL' && isStaff(actor)) return 'ACTIVE';
  return 'PENDING';
}
```

---

## F2.S4.P3 - SUG-012 - `email` e `cpf` obrigatorios travam o cadastro assistido

Casos reais que **quebram** hoje: contato idoso sem e-mail; mae e filha com o mesmo e-mail; vitima que nao
sabe o CPF do contato; pessoa em situacao de rua sem documentacao.

```prisma
model User {
  email String? @unique   // SUG-012
  cpf   String? @unique
  phone String            // identificador alternativo obrigatorio
}
```

Unicidade **parcial** (permite varios nulos):

```sql
-- apps/backend/prisma/migrations/<ts>_optional_email_cpf/migration.sql
DROP INDEX IF EXISTS "User_email_key";
DROP INDEX IF EXISTS "User_cpf_key";
CREATE UNIQUE INDEX user_email_uk ON "User" (lower(email)) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX user_cpf_uk   ON "User" (cpf)          WHERE cpf   IS NOT NULL;
-- CPF exigido apenas do TITULAR (cruzamento com SIGS via sigsMatricula)
ALTER TABLE "User" ADD CONSTRAINT user_titular_cpf_ck
  CHECK (role <> 'TITULAR' OR cpf IS NOT NULL);
```

---

## F2.S4.P4 - SUG-022 e SUG-023 - Consentimento, retencao e expurgo

```prisma
model User {
  consentVersion     String?
  consentAt          DateTime?
  consentIp          String?
  dataRetentionUntil DateTime?
  anonymizedAt       DateTime?
}
```

```ts
// apps/backend/src/privacy/retention.job.ts  (NOVO)
// ContactSearchLog registra busca por nome e CPF: dado sensivel, expurgo obrigatorio.
@Cron('0 4 * * *')
async expurgar() {
  const dias = Number(process.env.SEARCH_LOG_RETENTION_DAYS ?? 90);
  const { count } = await this.prisma.contactSearchLog.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - dias * 86_400_000) } },
  });
  this.logger.log(`expurgo ContactSearchLog: ${count} registros`);
}
```

Alimenta diretamente a pendencia **RIPD** (Relatorio de Impacto a Protecao de Dados Pessoais) do resumo
executivo.

---

## F2.S4.P5 - SUG-024 - Auditoria sem origem da requisicao

```prisma
model AuditLog {
  ip        String?
  userAgent String?
  requestId String?   // propagar do middleware existente
}
```

```ts
// apps/backend/src/audit/audit.service.ts
async create(actorId: string, dto: CreateAuditDto, req?: any) {
  return this.prisma.auditLog.create({
    data: {
      ...dto, actorId,
      ip: req?.ips?.[0] ?? req?.ip ?? null,
      userAgent: req?.headers?.['user-agent'] ?? null,
      requestId: req?.requestId ?? null,
    },
  });
}
```

Para servico municipal com valor probatorio, auditoria sem origem tem forca limitada.
