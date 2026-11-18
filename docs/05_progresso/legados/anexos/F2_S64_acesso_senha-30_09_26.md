# Anexo F2.S64 — Acesso e senha

> Fase **F2.S64** (+ F2.S62.P3) · Plano: [`../correcao_perfis_contato_cuidador-29_09_26-16_47.md`](../correcao_perfis_contato_cuidador-29_09_26-16_47.md)
> Revisão 30/09/2026: contato é perfil com cadastro próprio, então não existe mais senha padrão nem conta criada por terceiros.

## O que sai

| Hoje | Depois |
|------|--------|
| Titular cria `User` do contato com `Trocar123!` | Contato se cadastra com senha própria (F2.S62.P1); titular só convida (F2.S63.P2) |
| `mustChangePassword` para convidados | Só contingência (operador força) e rotação periódica |
| Cadastro público assume conta `INVITED` ou inativa | Cadastro público nunca altera conta existente; 409 com orientação |
| Esqueci-a-senha com e-mail + CPF | E-mail ou CPF + código SMS |
| Reativação apaga contatos | Reativação por código SMS, vínculos preservados |

## Código SMS (F2.S64.P1)

```prisma
enum VerificationPurpose {
  PASSWORD_RESET
  ACCOUNT_REACTIVATION
}

model VerificationCode {
  id         String              @id @default(uuid())
  purpose    VerificationPurpose
  userId     String              @map("user_id")
  codeHash   String              @map("code_hash")
  expiresAt  DateTime            @map("expires_at")
  attempts   Int                 @default(0)
  consumedAt DateTime?           @map("consumed_at")
  createdAt  DateTime            @default(now()) @map("created_at")

  @@index([userId, purpose, createdAt])
}
```

Regras: 6 dígitos, 10 min, 5 tentativas, 1 envio a cada 60 s por usuário e finalidade. Envio só por pedido explícito.

Fluxo:

1. `POST /auth/password/start { identifier }` (e-mail ou CPF) → resposta sempre neutra; se a conta existe com celular válido, envia o código.
2. `POST /auth/password/complete { identifier, code, newPassword }` → troca hash, `passwordChangedAt = now()`, `mustChangePassword = false`, apaga refresh tokens, `AuditLog`.
3. Conta `INATIVO` usa a mesma rota com finalidade `ACCOUNT_REACTIVATION` → volta a `ATIVO`.
4. Sem celular válido: orientar a procurar o operador; operador faz reset assistido (senha temporária + `mustChangePassword`).

Remover `POST /auth/forgot-password` atual.

## Troca obrigatória (F2.S64.P2)

- `mustChangePassword = true` só quando: operador força (contingência, suspeita de vazamento, reset assistido) ou `now() - passwordChangedAt > PASSWORD_MAX_AGE_DAYS` (variável de ambiente; vazia = desligado).
- Checagem no login e no guard: com a marca ativa (ou senha vencida), só `POST /auth/change-password`, `POST /auth/logout` e `GET /users/me`; demais rotas 403 `PASSWORD_CHANGE_REQUIRED`.
- APK e web já redirecionam para a troca quando `mustChangePassword` volta no login; manter e cobrir também o 403.
- Painel: ação «Forçar troca de senha» no usuário, com `AuditLog`.
