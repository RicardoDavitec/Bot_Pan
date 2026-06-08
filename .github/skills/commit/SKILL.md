---
name: commit
description: >-
  Formata e executa commits com gitmoji, conventional commits em portugues
  brasileiro sem acentuacao e timestamp no sufixo. Usar quando o usuario pedir
  commit, push, mensagem de commit, padrao corporativo, gitmoji, conventional
  commit ou sincronizacao com git remoto que envolva registrar alteracoes.
argument-hint: "Informe escopo e intencao (ex: backend, corrigir health check; mobile, fluxo panico)."
---

# Skill: commit

Padroniza mensagens e fluxo de `git commit` / `git push` no Bot_Pan.

## Formato obrigatorio (uma linha)

```text
<gitmoji> <tipo>(<escopo>): <descricao-curta-em-pt-br>_DD-MM-AA_hh-mm
```

### Regras

| Parte | Regra |
|-------|--------|
| Gitmoji | Um emoji no inicio, coerente com o tipo e o contexto da mudanca. |
| Tipo | Conventional commits em ingles minusculo: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. |
| Escopo | Curto, minusculo, sem espacos: `backend`, `mobile`, `web`, `docs`, `monorepo`, `infra`, `cursor`. |
| Descricao | Portugues brasileiro; **sem acentos** (acentuacao vira acentuacao); sem caracteres especiais desnecessarios; imperativo ou infinitivo curto. |
| Timestamp | `_DD-MM-AA_hh-mm` no fuso do projeto (`America/Sao_Paulo`). Comando: `TZ=America/Sao_Paulo date '+%d-%m-%y_%H-%M'`. |

## Gitmoji por tipo

| Tipo | Gitmoji | Palavras-chave (pt, sem acento) |
|------|---------|----------------------------------|
| feat | ✨ | funcionalidade, recurso, nova feature |
| fix | 🐛 | correcao, bug, erro, falha |
| docs | 📝 | documentacao, readme, guia |
| style | 💄 | formatacao, estilo, lint sem logica |
| refactor | ♻️ | refatoracao, reorganizar, simplificar |
| perf | ⚡ | desempenho, performance, otimizacao |
| test | ✅ | testes, cobertura, e2e, unitario |
| build | 📦 | build, dependencias, gradle |
| ci | 👷 | pipeline, workflow, github actions |
| chore | 🔧 | manutencao, tooling, skills |
| revert | ⏪ | reverter, desfazer commit |

## Fluxo obrigatorio para o agente

1. Resumir em uma frase a **intencao principal** do diff (uma intencao por commit).
2. Escolher `tipo`, `escopo` e gitmoji coerente.
3. Montar a linha completa com timestamp real no sufixo `_DD-MM-AA_hh-mm`.
4. **Exibir a mensagem proposta** ao usuario quando ele pedir aprovacao previa; se pediu commit direto, usar a mensagem montada.
5. `git add` apenas dos arquivos relevantes (ou `-A` se o usuario pediu salvar tudo).
6. `git commit -m "<mensagem>"`.
7. `git push` quando solicitado.

## Exemplos validos

- `✨ feat(backend): adicionar health check na raiz da api_08-06-26_11-30`
- `📝 docs(mobile): guia de apk release com adb usb_08-06-26_15-05`
- `🐛 fix(mobile): corrigir abertura do modal de panico_08-06-26_18-10`
- `🔧 chore(cursor): adicionar skill de commit corporativo_08-06-26_09-12`

## Referencia cruzada

- Checklist operacional: `docs/05-gestao-projeto/geral/FLUXO_COMMIT_CHECKLIST.md`
- Regras do repositorio: `AGENTS.md` (secao padrao de commit)

## Ordem de saida (resposta ao usuario)

1. Resultado objetivo (commit hash, branch, push).
2. Mensagem usada.
3. Proximo passo do plano ou checklist.
4. Extras opcionais alinhados ao plano.
