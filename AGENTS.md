# AGENTS.md — Bot_Pan

## Objetivo do repositório
Bot_Pan é um projeto monorepo unificado com backend, web, mobile e documentação operacional.

## Diretrizes gerais
- Priorizar soluções limpas, rastreáveis e fáceis de manter.
- Manter documentação e implementação alinhadas.
- Preservar o padrão de estrutura por apps e docs.
- Evitar duplicação de conhecimento.

## Padrão global de resposta
- Sempre responder nesta ordem: resultado objetivo, estado do plano/checklist, proximo item do plano, e so depois eventuais ideias extras.
- Antes de sugerir novos caminhos, destacar o item seguinte do checklist ou todo mais relevante.
- Se houver dois proximos passos claros, mostrar no maximo dois e manter o foco no plano documentado.
- Quando a tarefa alterar o estado do projeto, atualizar docs, checklist ou todo pertinente antes de encerrar.
- Evitar encerrar tarefas com muitas alternativas paralelas quando existir um proximo passo definido pelo plano.

## Estrutura principal
- `apps/backend`
- `apps/web`
- `apps/mobile`
- `docs/`
- `.github/skills/`

## Regras por módulo
### Backend
- Seguir validação forte de DTOs.
- Manter health check, logs e tratamento seguro de erros.
- Registrar tentativas técnicas em `docs/03-compilacao/` quando houver falha ou ajuste de build/deploy.
- Revisar impactos em `docs/01-arquitetura/backend/` e `docs/05-gestao-projeto/backend/` quando houver mudança estrutural.

### Web
- Manter fluxo administrativo simples e previsível.
- Validar env e build antes de publicar.
- Registrar decisões de interface e operação em docs quando relevante.
- Revisar impactos em `docs/01-arquitetura/frontend/` e `docs/05-gestao-projeto/frontend/` quando houver mudança estrutural.

### Mobile
- Priorizar fluxo de emergência e confiabilidade.
- Separar build de release das tentativas de debug quando aplicável.
- Registrar tentativas técnicas e lições de build em documentação própria.
- Revisar impactos em `docs/01-arquitetura/mobile/` e `docs/05-gestao-projeto/mobile/` quando houver mudança estrutural.

### Documentação
- Toda documentação importante deve ir para `docs/`.
- Atualizar índices e checklists sempre que houver alteração relevante.
- Evitar arquivos soltos sem contexto.
- Usar `docs/05_progresso/geral/FLUXO_COMMIT_CHECKLIST.md` como referência operacional para commits e validação.
- Manter o plano vigente em `docs/05_progresso/planos_ativos/` (anexos na mesma pasta; encerrados em `legados/`) como fonte principal de direção.

## Skills recomendados
O Cursor deste usuario descobre os skills em `.cursor/skills/` (catalogo do projeto; espelho em `.github/skills/`). Pessoal: `~/.cursor/skills/` (`_pmf`). Pedido `sincronize` equaliza `local = origin` (so GitHub). Subagentes: `.cursor/agents/`.
- `commit`, `sincronize`, `exporte`, `importe`, `documentar`, `documente-o-plano`, `implemente`, `implemente-continuo`, `glpi-followup`
- `implemente` para executar o plano vigente: commit por P; no fim de cada S rebuild local, teste, sessão e push; Docker só no servidor.
- `implemente-continuo` para o mesmo plano sem pausa entre tarefas P: checklist e commit por P e o próximo P no mesmo turno. A ordem "próximo item" não encerra o turno. Pausa só em circunstância especial no fim de cada S e no fim de cada F.
- `documentar` para planos, guias, progresso e decisões.
- `glpi-followup` para ITILFollowup no chamado GLPI do projeto.
- `registrar-tentativa` para falhas, builds, deploys e configurações.
- `revisar-docs` para auditoria de estrutura e links.
- `encerrar-sessao` para resumo formal do dia.
- `backup` para cópias de segurança.
- Skills por app:
  - `build-backend`
  - `build-web`
  - `build-mobile`
  - `empacotar-apk`

## GLPI (gestao de projeto)
- CLI local: `tools/glpi/glpi` (tokens em `~/.secrets/`, config em `.glpi/`)
- Hierarquia canônica Bot_Pan (IDs 12–30): `.glpi/hierarchy.yaml` e `docs/00-GLPI/`
- Ferramentas duplicadas por repositório; não depender do clone de outro projeto

## Textos de interface (UI / copy)
- Telas (PWA, portal, painel, mobile), banners, botões, erros exibidos e constantes de ciência usam **português brasileiro com acentuação correta**.
- Regra Cursor: `.cursor/rules/ui-pt-br-acentuacao.mdc`.
- Não misturar com a regra de commit abaixo (commit permanece sem acentos).

## Padrão de commit rígido
### Formato obrigatório
`<gitmoji> <tipo>(<escopo>): <mensagem-em-pt-br-sem-acentos>_DD-MM-AA_hh-mm`

### Regras
- Usar conventional commits com tipo semântico internacional, como `feat`, `fix`, `docs`, `chore`, `refactor`.
- Incluir gitmoji no início, coerente com o tipo e o contexto do commit.
- Mensagem curta em português-BR, sem acentuação e sem caracteres especiais desnecessários.
- Manter uma intenção principal por commit.
- Finalizar com timestamp `_DD-MM-AA_hh-mm` (dia-mês-ano_hora-minuto, fuso `America/Sao_Paulo`).

### Exemplo
- `✨ feat(backend): adicionar health check_08-06-26_11-30`

### Exemplos
- `✨ feat(backend): adicionar health check_08-06-26_11-30`
- `📝 docs(infra): atualizar visao grafica_08-06-26_15-05`
- `🐛 fix(mobile): corrigir fluxo de panico_08-06-26_18-10`
- `♻️ refactor(estrutura): reorganizar docs_08-06-26_19-42`

## Ordem recomendada de trabalho
1. Entender o impacto.
2. Executar a menor mudança possível.
3. Validar localmente só a compilação (`tsc`/build). Testes de backend, web e banco (Prisma) rodam **no servidor**: o agente faz commit + push e entrega o script/comando de build + up; o usuário faz pull e executa lá. APK: build e instalação **aqui** (`adb` no PowerShell Windows). **Não** subir containers nesta estação (sem permissão).
4. Registrar docs ou tentativa, se houver.
5. Comitar com o padrão rígido convencional + emoji + PT-BR + data/hora.
6. No servidor (`172.21.31.167`): `git pull` no clone + `docker compose up`. Skill `deploy-backend`.
