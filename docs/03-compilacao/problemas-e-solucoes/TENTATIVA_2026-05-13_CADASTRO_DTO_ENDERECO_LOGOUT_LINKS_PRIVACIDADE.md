# Tentativa 2026-05-13 - Cadastro com erro de propriedades, logout e links de privacidade

## Tentativa executada
- Fluxo de cadastro novo no mobile apos restart de frontend/backend.
- Preenchimento de CEP com busca automatica e envio do formulario de cadastro.
- Validacao dos links de "Sobre e privacidade" no app e disponibilidade no menu web.

## Falha ou resultado observado
- Erro no backend ao salvar cadastro: `Property (CEP, Street, Number, Neibourhood, city, sate) should not exist`.
- Botao "Sair" disponivel apenas na aba de contatos, causando baixa discoverabilidade.
- Links de privacidade no mobile apontando para rotas nao existentes.
- Painel web sem atalho claro para documentos publicos.

## Causa raiz
- `ValidationPipe` global com `whitelist: true` + `forbidNonWhitelisted: true` rejeitando campos nao declarados em `RegisterDto`.
- App mobile enviando endereco no payload de `/auth/register`, mas DTO nao aceitava os campos.
- URLs mobile configuradas para caminhos antigos (`/politica-de-uso`, `/descadastramento`, `/padroes-csae`) inexistentes no web atual.
- Ausencia de pagina publica `CSAE` e de entrada dedicada no menu administrativo web.

## Mudanca aplicada
- Backend:
  - `apps/backend/src/auth/dto/register.dto.ts`: adicionados campos opcionais `cep`, `street`, `number`, `complement`, `neighborhood`, `city`, `state`.
  - `apps/backend/src/auth/auth.service.ts`: persistencia dos campos de endereco em `create` e nos fluxos de reativacao/convite.
- Mobile:
  - `apps/mobile/lib/settings.ts`: URLs atualizadas para rotas publicas reais:
    - `/politicas/privacidade/`
    - `/politicas/exclusao-conta/`
    - `/politicas/csae/`
  - `apps/mobile/app/(tabs)/profile.tsx`: acao de logout adicionada em "Configuracoes".
  - `apps/mobile/app/(tabs)/contacts.tsx`: botao de sair removido da aba de contatos.
- Web:
  - `apps/web/public/politicas/csae/index.html`: nova pagina publica.
  - `apps/web/public/politicas/index.html`: novo card/link para CSAE.
  - `apps/web/src/layouts/admin-layout.tsx`: novo item "Documentos Publicos" no menu.
  - `apps/web/src/pages/admin/admin-home-page.tsx`: card de acesso rapido para documentos.
  - `apps/web/src/pages/public/policies-page.tsx`: links alinhados ao trio esperado no app.

## Proximo item do plano/checklist
1. Subir backend/frontend no servidor e validar E2E:
   - novo cadastro com CEP,
   - logout pela aba "Meus dados",
   - abertura dos 3 links de privacidade no mobile,
   - acesso aos documentos via menu web.
