---
name: documentar
description: "Use para documentar, registrar, atualizar README, criar guia, relatorio, plano ou decisao no Bot_Pan. Aceite pedidos curtos como 'documente' e converta em uma acao de documentacao com alvo em docs/. Nao use para erro/tentativa de build deploy (use registrar-tentativa), nem para encerramento de sessao ou backup."
argument-hint: "Informe modulo, tipo de doc, pasta alvo e objetivo (ex: docs/10-imagens, guia visual, inventario; docs/05-gestao-projeto, relatorio de deploy)."
---

# Skill: documentar

Executa documentacao padronizada para o projeto Bot_Pan com foco em pouca friccao e alta rastreabilidade.

## Contexto do Bot_Pan
- Estrutura principal: `apps/backend`, `apps/web`, `apps/mobile`, `docs/`
- A documentacao deve refletir a proposta unificada do projeto
- Use sempre nomes em PT-BR e com foco em execucao e acompanhamento

## Modo eficiente
- Se a solicitacao for vaga, fazer no maximo 2 perguntas curtas: destino da doc e objetivo imediato
- Se o pedido vier apenas como 'documente', assumir que ha necessidade de identificar a pasta docs mais provavel e propor a acao correspondente
- Manter checklists e todo lists atualizados sempre que houver mudanca de estado, mesmo fora de skills especificos
- Usar o plano registrado como guia principal de execucao; ideias extras sao secundarias e nao devem deslocar o foco do proximo passo
- Nao repetir politica inteira na resposta
- Reportar saida curta: arquivo criado/atualizado, indice ajustado e status

## Ciclo de execucao esperado
- Quando houver tentativa frustrada, registrar o que falhou antes de partir para a proxima acao
- Manter a busca por solucao ate obter um resultado util ou confirmar bloqueio real
- Documentar a tentativa frustrada, a correcao aplicada e a solucao final em ordem cronologica
- Se a tarefa mudar de rumo, registrar a justificativa da mudanca

## Direcao por plano
- Antes de sugerir caminhos adicionais, atualizar e exibir o proximo item do checklist/todo mais relevante
- Se houver mais de um proximo passo, mostrar no maximo dois itens do plano
- Priorizar a sequencia do plano documentado acima de ideias paralelas ou desvios de escopo

## Como interpretar o pedido
- Se o usuario disser apenas 'documente', buscar o contexto recente e escolher a subpasta de docs mais provavel
- Se houver alteracao funcional, documentar a mudanca na pasta filha pertinente antes de responder
- Se a tarefa envolver um modulo especifico, criar/editar o arquivo dentro da subpasta desse modulo em docs/

## Fluxo minimo obrigatorio
1. Identificar tipo, modulo e pasta alvo.
2. Nomear arquivo:
   - Historico: `CATEGORIA_AAAA-MM-DD_DESCRICAO_CURTA.md`
   - Perene: `DESCRICAO_DO_ASSUNTO.md`
3. Criar ou atualizar documento com cabecalho, sumario executivo e secoes objetivas.
4. Atualizar o `README.md` da pasta de destino se existir.
5. Se for tentativa/build/deploy, usar `registrar-tentativa`.
6. Se houver alteracao funcional relevante, atualizar o checklist de acompanhamento.
7. Versionar as mudancas em `docs/` e perguntar se deseja registrar commit no formato obrigatorio: `<emoji> <tipo>(<escopo>): <mensagem-curta-pt-br-sem-acentos>_DD_MM_YY-hh_mm`.

## Saida padrao esperada
- O que foi feito
- O que falta do plano
- Proximo item do checklist/todo
- Apenas depois disso, eventuais opcoes de continuidade

## Ordem fixa de saida
1. Resultado objetivo da acao
2. Estado atual do plano/checklist
3. Proximo item do plano em andamento
4. Opcional: ideias extras somente se nao desviarem do plano

## Exemplos de leitura do pedido
- 'documente' -> inferir contexto recente e propor/realizar a documentacao na subpasta de docs relacionada
- 'documente o frontend' -> editar o material em `docs/` ligado ao frontend e atualizar o README local
- 'documente a migracao do servidor' -> criar/atualizar relatorio em `docs/05-gestao-projeto/infra/`
- 'documente as imagens' -> atualizar `docs/10-imagens/README.md` e o catalogo visual da pasta
- 'documente as tentativas' -> registrar falhas, ajustes e solucao encontrada na area de docs apropriada

## Regras essenciais
- Evitar arquivo solto na raiz de `docs/`.
- Usar nomenclatura clara, preferencialmente em maiusculas e com underscore quando for historico.
- Historicos devem incluir data `AAAA-MM-DD`.
- Nao usar `--force` em tarefas de documentacao.
