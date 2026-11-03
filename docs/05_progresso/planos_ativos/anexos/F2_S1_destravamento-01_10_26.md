# F2.S1 - Destravamento imediato (bloqueadores de teste)

> Anexo do plano `auditoria_corretiva_botpan-01_10_26-10_32.md` - fase F2.S1
> Achados reportados em teste manual de 01/10/2026.

## SUG-032 - Login `admin@admin.admin` negado apos reinicializacao do painel

**Severidade:** ALTA (bloqueador) · **Sintoma:** "e-mail ou senha invalidos" com usuario confirmado na
tabela `User`; `Ctrl+F5` nao resolve.

### Arquivos a inspecionar

```
apps/backend/src/auth/auth.service.ts          <- validateUser / login
apps/backend/src/auth/auth.controller.ts       <- POST /auth/login
apps/backend/prisma/seed.ts                    <- bootstrap do admin
apps/web/src/pages/Login.tsx                   <- confirmar caminho real
apps/web/.env                                  <- VITE_API_URL / NEXT_PUBLIC_API_URL
```

### Diagnostico SQL (rodar na ordem)

```sql
-- 1) O hash e bcrypt de fato? (bcrypt = 60 chars, prefixo $2a$/$2b$/$2y$)
SELECT id, email, account_status, role, service,
       length(password) AS tam_hash,
       left(password,4) AS prefixo,
       (password LIKE '$2%') AS parece_bcrypt
FROM "User" WHERE lower(email) = 'admin@admin.admin';

-- 2) Divergencia de caixa ou espaco?
SELECT id, '[' || email || ']' AS email_delimitado,
       (email = lower(trim(email))) AS esta_normalizado
FROM "User" WHERE lower(trim(email)) = 'admin@admin.admin';

-- 3) Status e coerencia de perfil
SELECT email, role, service, account_status, contact
FROM "User" WHERE lower(email) = 'admin@admin.admin';
```

| tam_hash | parece_bcrypt | Diagnostico |
|---:|:---:|---|
| 60 | true | hash ok -> investigar causas 2, 3 ou 4 |
| != 60 | false | **senha em texto puro ou outro algoritmo** -> causa raiz |

Esperado para o master: `role='ADMIN_MASTER'`, `account_status='ACTIVE'`, `service=NULL`
(porque `ROLES_WITH_SERVICE = ['TITULAR','OPERADOR']` em `auth.constants.ts`; `serviceForRole()` retorna
`null` para ADMIN_MASTER). Se o seed gravou `service='PANIC'`, o CHECK `user_role_service_ck` pode ter
rejeitado ou deixado a linha inconsistente.

**Causa 4:** painel reinicializado apontando para outro backend/porta -> consulta banco diferente.

### Correcao: `apps/backend/src/auth/auth.service.ts`

```ts
// apps/backend/src/auth/auth.service.ts
private readonly logger = new Logger(AuthService.name);

/** Normalizacao unica de e-mail: usar NO LOGIN e NO CADASTRO. */
static normalizeEmail(raw?: string | null): string {
  return (raw ?? '').trim().toLowerCase();
}

async validateUser(emailRaw: string, password: string) {
  const email = AuthService.normalizeEmail(emailRaw);

  const user = await this.prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { id:true, email:true, name:true, password:true,
              role:true, service:true, contact:true, accountStatus:true },
  });

  // Motivo real -> log interno. Mensagem ao cliente -> sempre a mesma
  // (defesa contra enumeracao de usuarios).
  const deny = (reason: string) => {
    this.logger.warn(`login_denied email=${email} reason=${reason}`);
    throw new UnauthorizedException('E-mail ou senha invalidos.');
  };

  if (!user) return deny('user_not_found');

  // Guarda contra seed com senha em texto puro (SUG-032, causa 1)
  if (!user.password || !/^\$2[aby]\$/.test(user.password)) {
    return deny('password_hash_malformed');
  }

  if (!(await bcrypt.compare(password, user.password))) return deny('password_mismatch');

  // Conta inativa: mensagem ESPECIFICA, pois nao e erro de credencial
  if (user.accountStatus !== 'ACTIVE') {
    this.logger.warn(`login_denied email=${email} reason=account_${user.accountStatus}`);
    throw new UnauthorizedException(
      user.accountStatus === 'PENDING'
        ? 'Cadastro em analise. Aguarde a aprovacao.'
        : 'Conta indisponivel. Procure o administrador.',
    );
  }

  const { password: _omit, ...safe } = user;
  return safe;
}
```

### Arquivo NOVO: `apps/backend/prisma/seed-admin.ts`

```ts
// apps/backend/prisma/seed-admin.ts
// Uso: ADMIN_EMAIL=... ADMIN_PASSWORD=... npx ts-node prisma/seed-admin.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();
const BCRYPT_ROUNDS = 12;

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const plain = process.env.ADMIN_PASSWORD ?? '';
  if (!email || plain.length < 8) {
    throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (min. 8 caracteres).');
  }
  const password = await bcrypt.hash(plain, BCRYPT_ROUNDS);

  const user = await prisma.user.upsert({
    where: { email },
    update: {                       // idempotente: corrige hash malformado anterior
      password, role: 'ADMIN_MASTER', service: null,
      contact: false, accountStatus: 'ACTIVE',
    },
    create: {
      email, name: 'Administrador Master', password,
      role: 'ADMIN_MASTER', service: null, contact: false,
      accountStatus: 'ACTIVE', registrationSource: 'ASSISTED_PANEL',
    },
    select: { id:true, email:true, role:true, accountStatus:true },
  });
  console.log('[seed-admin] ok:', user, 'rounds=', BCRYPT_ROUNDS);
}
main().finally(() => prisma.$disconnect());
```

> `admin@admin.admin` com senha trivial so em ambiente de teste isolado. Antes de qualquer exposicao,
> trocar por e-mail institucional e exigir troca no primeiro acesso (`mustChangePassword`).

### Teste de aceite

| # | Passo | Esperado |
|---|---|---|
| 1 | Rodar diagnosticos 1 a 3 | Causa raiz identificada |
| 2 | Rodar `seed-admin.ts` | `parece_bcrypt=true`, `tam_hash=60` |
| 3 | Login no painel | Acesso concedido |
| 4 | Login com `ADMIN@ADMIN.ADMIN ` | Concedido (normalizacao) |
| 5 | Senha errada | 401 generico; log `password_mismatch` |
| 6 | `accountStatus='PENDING'` | "Cadastro em analise" |

---

## SUG-033 - `ThrottlerException: Too Many Requests` no login

**Severidade:** ALTA (bloqueador; em producao, negacao de servico a usuario legitimo)

### Arquivos

```
apps/backend/src/main.ts                     <- trust proxy (CRITICO atras de Nginx/Docker)
apps/backend/src/app.module.ts               <- ThrottlerModule.forRoot
apps/backend/src/auth/auth.controller.ts     <- @Throttle no login
apps/backend/src/auth/login-throttler.guard.ts  <- NOVO
apps/web/src/pages/Login.tsx                 <- tratamento de 
