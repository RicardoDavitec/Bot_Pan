# Sessão 2026-05-13 — Encerramento

**Data:** 13 de maio de 2026
**Foco:** Diagnóstico e correção de falha crítica de autenticação (500 no login admin)

---

## Sumário Executivo

Sessão focada em debugging de erro 500 em `POST /auth/login` que impedia o login do usuário `admin@botpan.local` no frontend web. Dois problemas encadeados foram identificados e resolvidos. Commit remoto de fix foi integrado via `git pull`.

---

## Commits do Dia

| Hash | Descrição |
|------|-----------|
| `066eeae` | ✨ feat(backend): adicionar phone em User e tornar phone de contato opcional |
| `154acc1` | ✨ feat(mobile+backend): implementar fase 1 e 2 refatoracao de signup device boot logout |
| `e6f6515` | ✨ feat(integracao): corrigir cadastro endereco logout e links de privacidade |
| `58ce06a` | ✨ feat(web): adicionar campos de endereco no formulario de cadastro de usuario |
| `99f7533` | 🐛 fix(auth): evitar 500 em hash de senha invalido no login *(vindo do remoto)* |
| `9bdeb4f` | 🐛 fix(backend): corrigir migration sql e log de excecoes nao-HTTP |

---

## Problemas Identificados e Resolvidos

### 1. Migração `phone` não aplicada no banco
- A migração `20260513120000_add_phone_to_user_and_optional_contact_phone` existia mas nunca havia sido aplicada.
- O SQL da migração usava nomes de tabelas errados (`"users"`, `"emergency_contacts"`) em vez de `"User"` e `"EmergencyContact"` (convenção Prisma/PostgreSQL do projeto).
- Resultado: toda query Prisma em `User` falhava com "column phone does not exist" → 500.
- **Correção:** SQL corrigido; ALTER TABLE aplicado diretamente no banco; migração registrada em `_prisma_migrations`.

### 2. `bcrypt.compare` sem tratamento de exceção
- Hash corrompido/inválido no banco causava exceção não capturada em `auth.service.ts`.
- **Correção:** commit `99f7533` do remoto trouxe o método `comparePasswordSafely` com try-catch adequado.

### 3. Filtro de exceções sem stack trace
- `AllExceptionsFilter` logava apenas "Erro interno do servidor" para exceções não-HTTP, dificultando debug futuro.
- **Correção:** filtro melhorado para logar `err.stack` quando a exceção não é `HttpException`.

---

## Decisões

- Mantida melhoria de logging no filtro de exceções mesmo após o pull do fix de auth.
- Migration marcada manualmente como aplicada em `_prisma_migrations` para não conflitar com Prisma deploy futuro.

---

## Estado ao Encerrar

- Backend rodando em produção: ✅
- Login `/auth/login` retorna 401 (credencial errada) em vez de 500: ✅
- Commit local pendente de push: `9bdeb4f`

---

## Próximas Ações

1. **Push do commit local** após reinicialização: `git push origin main`
2. **Verificar senha do admin** — o login retornou 401, indicando que `admin123` não é a senha correta. Redefinir se necessário.
3. Se necessário, rodar `prisma migrate deploy` no próximo deploy para garantir consistência do histórico de migrações.
