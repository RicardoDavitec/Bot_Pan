# Storybook — paineis CRUD admin (Web)

## Objetivo

Isolar os paineis CRUD do modulo Web para revisao de layout e ergonomia (item **7.1** dos refinamentos), sem depender do backend em execucao.

## Comandos

Na raiz do monorepo:

```bash
npm run storybook --workspace=@bot-pan/web
```

Build estatico (CI ou preview):

```bash
npm run build-storybook --workspace=@bot-pan/web
```

Saida padrao: `apps/web/storybook-static/`.

## Stories disponiveis

| Story | Componente | Rota simulada |
|-------|------------|---------------|
| Admin/CRUD/TabelaScroll | demo `CrudTableWrap` | — (isolado) |
| Admin/CRUD/Usuarios | `AdminUsersPage` | `/admin/usuarios` |
| Admin/CRUD/Contatos | `AdminContactsPage` | `/admin/contatos` |
| Admin/CRUD/Cuidadores | `AdminCaregiversPage` | `/admin/cuidadores` |
| Admin/CRUD/Acessos | `AdminAccessPage` | `/admin/acessos` |
| Admin/CRUD/Configuracoes | `AdminConfigPage` | `/admin/config` |
| Admin/CRUD/UsuariosPendentes | `PendingUsersPage` | `/admin/usuarios-pendentes` |
| Admin/Gestao/Distribuicao | `AdminDistributionPage` | `/admin/distribuicao` |
| Portal/DownloadApp | `AppDownloadPage` | `/portal/app` |

### Variantes `ListaLongaScroll`

Stories com sufixo **ListaLongaScroll** usam `createLongScrollMockStore()` — dezenas de linhas para validar:

- area de scroll vertical limitada (~68vh);
- cabecalho fixo da tabela;
- barra horizontal espelhada (`position: sticky`) sincronizada com o conteudo.

Priorizar revisao em **Admin/CRUD/TabelaScroll** antes de alterar paginas reais; depois validar nos paineis CRUD/Gestao/Portal correspondentes.

## Mock de dados

- Fixtures: `apps/web/src/storybook/fixtures.ts`
- Store mutavel em memoria: `apps/web/src/storybook/mock-store.ts`
- API fake (`StorybookApiClient`): rotas `/users`, `/contacts/*`, `/caregivers`, `/device-tokens`, `/admin/app-releases`, `/app-releases`
- `fetch` global mockado para `/api/admin/config` (tela de configuracoes) e downloads de APK

Usuario padrao nas stories: **ADMIN_MASTER** (`Ana Master Silva`). Variantes com **Admin Panico** existem onde permissoes importam.

## Como iterar layout (7.1)

1. Abrir Storybook e escolher **Admin/CRUD/TabelaScroll** para prototipar densidade e scroll.
2. Validar variantes **ListaLongaScroll** nos paineis CRUD, Gestao e Portal.
3. Ajustar CSS em `apps/web/src/styles.css` ou `CrudTableWrap` / classes dos formularios.
4. Validar variantes Master vs Admin Panico quando houver restricao de edicao.
5. Repetir com dados longos nos fixtures antes do QA final (7.1.d).

## Arquivos de configuracao

- `.storybook/main.ts` — entradas e addons
- `.storybook/preview.tsx` — import do CSS global
- `apps/web/src/storybook/decorators.tsx` — shell admin + router + auth mock

## Padroes de filtro (7.1)

| Padrao | Onde | Componente |
|--------|------|------------|
| Busca dinamica usuario | Contatos titular, Usuarios dispositivos, vinculo contato | `UserSearchField` |
| Filtros compactos (select fit) | Usuarios, Contatos, Acessos | `CrudFilterBox` + `FitWidthSelect` |
| Busca composta (4 campos + Enter) | Contatos gerenciar, Cuidadores | `CompositeFilterFields` |

**Candidatos a migrar para busca composta** (mesma filosofia, ainda campo unico):

- `AdminUsersPage` — Buscar em Gerenciar usuarios
- `AdminAccessPage` — Buscar nome/email
- `admin-data-page.tsx` (legado, fora das rotas) — busca unica

## Referencias

- [Refinamentos gerais Jun26 — item 7.1](../05-gestao-projeto/geral/Refinamentos%20gerais%20Jun26.md)
- [CRUD Admin 7.1 — desenvolvimento](../05-gestao-projeto/frontend/CRUD_ADMIN_7_1_DESENVOLVIMENTO.md)
- [Sessao 24/06/2026](../05-gestao-projeto/geral/SESSAO_2026-06-24_WEB_CRUD_STORYBOOK.md)

## Commits de referencia

- `ef271f6` — Storybook e mocks
- `5ed0600` — paineis CRUD 7.1
