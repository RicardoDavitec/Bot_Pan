# CRUD Admin Web — item 7.1 (desenvolvimento)

## Objetivo

Documentar a implementacao dos paineis CRUD administrativos (usuarios, contatos, acessos, configuracoes) alinhada ao item **7.1** dos [Refinamentos gerais Jun/2026](../geral/Refinamentos%20gerais%20Jun26.md).

## Escopo entregue (24/06/2026)

| Painel | Rota | Principais mudancas |
|--------|------|---------------------|
| Usuarios | `/admin/usuarios` | Formulario seccionado; caixa Filtros; tabela editavel; busca dinamica em dispositivos; coluna Nome em pendentes |
| Contatos | `/admin/contatos` | Busca dinamica de titular; filtros compostos (Nome/Email/CPF/Telefone + Enter); vinculo opcional com busca |
| Acessos | `/admin/acessos` | Filtros avancados; coluna Nome ampliada; acoes em listbox por permissao |
| Configuracoes | `/admin/config` | Campos numericos compactos (7 digitos operacao; 5 digitos Plano H push) |

## Componentes reutilizaveis

| Componente | Caminho | Uso |
|------------|---------|-----|
| `CrudFilterBox` | `apps/web/src/components/admin/crud-filter-box.tsx` | Caixa "Filtros" padronizada |
| `FitWidthSelect` | idem | Select com largura = maior option + 2 caracteres |
| `UserSearchField` | `apps/web/src/components/admin/user-search-field.tsx` | Busca dinamica de usuario (Enter/Tab confirma) |
| `CompositeFilterFields` | `apps/web/src/components/admin/composite-filter-fields.tsx` | Busca composta; Enter aplica; Tab entre campos |
| `selectWidthStyle` | `apps/web/src/lib/select-fit-width.ts` | Helper de largura em `ch` |

## Classes CSS (7.1)

Definidas em `apps/web/src/styles.css`:

- `.crud-filter-box`, `.crud-filter-grid`, `.crud-filter-field*`
- `.crud-form-section`, `.crud-form-grid`, `.crud-field-span-2`
- `.crud-table-editable`, `.crud-table-readonly`, `.cell-name`, `.cell-email`, etc.
- `.input-numeric-7`, `.input-numeric-5`
- `.user-search-field`, `.crud-composite-filter*`

## Storybook

- Guia operacional: [STORYBOOK_CRUD_ADMIN.md](../../06-guias-rapidos/web/STORYBOOK_CRUD_ADMIN.md)
- Comandos: `npm run storybook --workspace=@bot-pan/web`
- Mock: `apps/web/src/storybook/` (fixtures, store, API fake, decorators)
- Stories: `apps/web/src/stories/admin/*.stories.tsx`

## Regra de negocio futura — item 10.4

Endereco no cadastro Web passara a ser **obrigatorio** (backend + validacao). No APP, politica a definir (opcional ou postergado). A UI atual ainda exibe "Endereco (opcional)" ate implementacao de **10.4**.

## Pendencias

| Item | Descricao |
|------|-----------|
| **10.4** | Endereco obrigatorio Web + decisao APP |
| Migracao filtros | Usuarios/Acessos ainda usam busca unica; candidatos a `CompositeFilterFields` (ver guia Storybook) |

## QA 7.1.d

Concluido em ambiente real (Storybook + paineis em producao/staging): scroll tabelas, filtros compactos e formularios seccionados validados.

## Extensao 9.1 — Cuidadores (16/06/2026)

| Painel | Rota | Padrao 7.1 reutilizado |
|--------|------|--------------------------|
| Cuidadores | `/admin/cuidadores` | `CrudFilterBox`, `CompositeFilterFields`, `CrudTableWrap`, form seccionado, listbox de acoes, grid de horarios semanais (3 periodos/dia: manha, tarde, noite) |

Story: `Admin/CRUD/Cuidadores` em Storybook.

Horarios: Prisma `CaregiverScheduleSlot` com enum `CaregiverWorkPeriod` (`MORNING`, `AFTERNOON`, `EVENING`); chave unica `(caregiverProfileId, dayOfWeek, period)`.

## Commits de referencia

| Commit | Descricao |
|--------|-----------|
| `ef271f6` | Storybook CRUD admin, mocks e guia |
| `5ed0600` | Painéis CRUD 7.1 e docs refinamentos |

## Validacao local

```bash
npm run build --workspace=@bot-pan/web
npm run build-storybook --workspace=@bot-pan/web
npm run dev --workspace=@bot-pan/web
```
