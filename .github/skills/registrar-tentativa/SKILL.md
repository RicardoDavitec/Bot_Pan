---
name: registrar-tentativa
description: "Use para registrar tentativa tecnica, falha, erro ou acerto parcial de build, deploy, configuracao ou integracao no Bot_Pan."
argument-hint: "Informe ferramenta, comando, erro exato e contexto da tentativa."
---

# Skill: registrar-tentativa

Registra tentativas tecnicas do Bot_Pan com foco em rastreabilidade, comparacao de falhas e reaproveitamento de solucoes.

## Contexto do Bot_Pan
- O projeto novo deve herdar o aprendizado util de BotPanLea e simp_bot_pan
- Cada falha relevante deve virar referencia futura em docs de compilacao ou operacao
- A tentativa deve ser documentada com causa, efeito, solucao e proximo passo

## Modo eficiente
- Fazer no maximo 2 perguntas: comando executado e mensagem de erro
- Nao repetir a politica completa na resposta
- Reportar saida curta com arquivo, indice e status

## Fluxo minimo obrigatorio
1. Identificar a tentativa e seu escopo.
2. Criar ou atualizar um arquivo de log de tentativa em `docs/03-compilacao/`.
3. Atualizar correlacao de tentativas se existir no projeto.
4. Se houve efeito funcional, sinalizar a necessidade de atualizar o checklist.
5. Versionar as mudancas em `docs/`.
6. Sugerir commit apropriado e perguntar sobre push.

## Regras essenciais
- Nao usar este skill para resumo geral de progresso.
- Nao tratar como documentacao comum quando o foco for erro de build ou deploy.
- Registrar a causa raiz quando conhecida e separar sintoma de solucao.
