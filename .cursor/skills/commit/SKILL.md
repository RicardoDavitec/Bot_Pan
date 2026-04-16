---
name: commit
description: >-
  Formata mensagens de commit com emoji (gitmoji), conventional commits em
  portugues brasileiro sem acentuacao, data e hora no sufixo. Usar quando o
  usuario pedir commit, push, mensagem de commit, revisao antes de commitar,
  padrao corporativo, conventional commit, gitmoji, ou sincronizacao com git
  remoto que envolva registrar alteracoes.
---

# Commit — padrao corporativo Bot_Pan

## Quando aplicar

- Antes de `git commit` ou quando o usuario pedir sugestao de mensagem.
- Sempre **mostrar a mensagem proposta** e pedir **aprovacao explicita** antes de executar o commit, salvo se o usuario ja tiver colado a mensagem final exata.

## Formato obrigatorio (uma linha)

```text
<emoji> <tipo>(<escopo>): <descricao-curta-em-pt-br>_DD-MM-YY_hh:mm
```

### Partes

| Parte | Regra |
|-------|--------|
| Emoji | Um emoji no inicio, alinhado ao **tipo** (tabela gitmoji abaixo). |
| Tipo | Conventional commits em ingles minusculo: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. |
| Escopo | Curto, minusculo, sem espacos: `mobile`, `backend`, `web`, `docker`, `docs`, `monorepo`, `cursor`, `infra`. |
| Descricao | Portugues **brasileiro**; **sem acentos** (a, e, i, o, u sem til ou cedilha); sem caracteres especiais desnecessarios; imperativo ou infinitivo curto. |
| Sufixo | `_DD-MM-YY_hh:mm` com data e hora **reais** no fuso do projeto (ex.: `America/Sao_Paulo`). |

### Gitmoji sugerido por tipo

| Tipo | Emoji | Palavras-chave (pt, sem acento) |
|------|-------|----------------------------------|
| feat | ✨ | funcionalidade, recurso, nova feature |
| fix | 🐛 | correcao, bug, erro, falha |
| docs | 📝 | documentacao, readme, guia, changelog |
| style | 💄 | formatacao, estilo, lint sem logica |
| refactor | ♻️ | refatoracao, reorganizar, simplificar |
| perf | ⚡ | desempenho, performance, otimizacao |
| test | ✅ | testes, cobertura, e2e, unitario |
| build | 📦 | build, dependencias, bundler, gradle |
| ci | 👷 | pipeline, workflow, github actions |
| chore | 🔧 | manutencao, tarefas internas, tooling |
| revert | ⏪ | reverter, desfazer commit |

## Fluxo obrigatorio para o agente

1. Resumir em uma frase a **intencao principal** do diff (uma intencao por commit).
2. Escolher `tipo` e `escopo`.
3. Montar a linha completa com sufixo `_DD-MM-YY_HH:MM`.
4. **Exibir a mensagem proposta** ao usuario.
5. Aguardar aprovacao (ou mensagem substituta).
6. So entao `git commit` (e `git push` se solicitado).

## Exemplos validos

- `✨ feat(backend): adicionar health check na raiz da api_15-04-26_14:30`
- `📝 docs(mobile): guia de apk release com adb usb_15-04-26_15:05`
- `🐛 fix(mobile): corrigir leitura da url base em release_15-04-26_18:10`

## Referencia interna

Detalhes operacionais e checklist: `docs/05-gestao-projeto/geral/FLUXO_COMMIT_CHECKLIST.md` no repositorio Bot_Pan (ou copia sincronizada em Bot_Pan_Cursor).
