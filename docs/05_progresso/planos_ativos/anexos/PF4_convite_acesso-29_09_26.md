# Anexo PF4 — Convite, prova de posse e acesso

> Fase **PF4** (+ PF0.P5/P6) · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)

## Problemas que este anexo fecha

| Falha | Onde | Correção |
|-------|------|----------|
| Senha fixa `Trocar123!` para toda conta convidada | `contacts.service.ts` `INVITED_INITIAL_PASSWORD` | Conta nova só nasce no aceite do convite, com senha definida pela pessoa |
| `mustChangePassword` só respeitado no APK | `auth.service.login` | Guard no backend (PF0.P5) |
| Cadastro público assume conta `INVITED` | `auth.service.register` linhas ~202–246 | Congelado (PF0.P6), removido (PF4.P5) |
| Cadastro público reativa conta inativa e apaga contatos | `auth.service.register` linhas ~149–200 | OTP no telefone cadastrado (PF4.P4) |
| Esqueci-a-senha só com e-mail + CPF | `auth.service.forgotPassword` | CPF + OTP (PF4.P4) |
| Vínculo imposto sem aceite | `contacts.service.resolveLinkedUserId` | Vínculo `PENDENTE` até aceite (PF4.P2/P3) |

## Tabelas novas

```prisma
enum VerificationPurpose {
  CONTACT_INVITE
  PASSWORD_RESET
  ACCOUNT_REACTIVATION
}

model VerificationCode {
  id         String              @id @default(uuid())
  purpose    VerificationPurpose
  userId     String?             @map("user_id")
  phone      String
  codeHash   String              @map("code_hash")
  expiresAt  DateTime            @map("expires_at")
  attempts   Int                 @default(0)
  consumedAt DateTime?           @map("consumed_at")
  createdAt  DateTime            @default(now()) @map("created_at")

  @@index([phone, purpose, createdAt])
}

model ContactInvite {
  id         String    @id @default(uuid())
  linkId     String    @unique @map("link_id")   // EmergencyContact.id
  tokenHash  String    @unique @map("token_hash")
  phone      String
  email      String?
  expiresAt  DateTime  @map("expires_at")
  consumedAt DateTime? @map("consumed_at")
  createdAt  DateTime  @default(now()) @map("created_at")
}
```

Regras: código de 6 dígitos, validade 10 min, no máximo 5 tentativas, um envio a cada 60 s por telefone e finalidade; token de convite com 32 bytes aleatórios, só o hash (SHA-256) no banco, validade 72 h, uso único. Nenhum envio fora de ação explícita do usuário (regra de custo).

## Fluxo do convite

```mermaid
sequenceDiagram
  participant T as Titular (APK)
  participant API as Backend
  participant SMS as Gateway SMS
  participant C as Contato
  T->>API: POST /contacts (CPF, nome, telefone)
  API->>API: vínculo PENDENTE + ContactInvite
  API->>SMS: "Fulano quer você como contato: https://…/convite/TOKEN"
  SMS-->>C: SMS
  C->>API: abre /convite/TOKEN (web) → instala APK / abre app
  C->>API: POST /auth/invite/start (token)
  API->>SMS: código OTP para o telefone do convite
  C->>API: POST /auth/invite/complete (token, código, senha se conta nova)
  API->>API: cria User role=CONTATO (se novo) · vínculo ATIVO · tokens JWT
```

Contato que **já tem conta** (qualquer `role`): recebe push + item em «Convites» no APK; aceita logado, sem OTP.

CPF do convite já pertence a uma conta: o vínculo aponta para ela e o convite é entregue por push; o SMS não revela que a conta existe.

## Esqueci-a-senha e reativação (PF4.P4)

1. `POST /auth/password/start` (e-mail ou CPF) → resposta sempre neutra; se a conta existe e tem telefone válido, envia OTP.
2. `POST /auth/password/complete` (identificador, código, nova senha) → troca hash, zera `mustChangePassword`, apaga refresh tokens, `AuditLog`.
3. Reativação usa o mesmo fluxo com finalidade `ACCOUNT_REACTIVATION`; **não** apaga contatos existentes (remover o `deleteMany` atual).
4. Conta sem telefone válido: mensagem para procurar o operador; reset assistido pelo painel (operador define senha temporária + `mustChangePassword`).

## Contas `INVITED` existentes (PF4.P5)

- `registration_source='INVITED' AND must_change_password`: trocar `password_hash` por hash de valor aleatório descartado; vínculos correspondentes seguem `ATIVO` (PF3.P3), mas a pessoa entra pelo fluxo de esqueci-a-senha com OTP ou por convite reenviado pelo titular.
- Remover `INVITED_INITIAL_PASSWORD`, `INVITED_LEGACY_PASSWORDS`, `tryMigrateLegacyInvitedPassword` (PF6.P5).
- `registrationSource` continua como **origem** para auditoria; nenhuma regra de acesso depende dele.

## Flags

| Flag | Default | Uso |
|------|---------|-----|
| `AUTH_LEGACY_ACCOUNT_CLAIM_ENABLED` | `false` | PF0.P6 → removida em PF4.P5 |
| `AUTH_FORGOT_PASSWORD_CPF_ENABLED` | `false` | PF0.P6 → removida em PF4.P4 |
| `CONTACT_INVITE_SMS_ENABLED` | `true` em homolog/prod | Desliga só o SMS (convite fica disponível por push/código no APK) |
