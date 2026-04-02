---
name: documentar
description: "Use para documentar progresso, relatorio, plano, guia ou decisao no Bot_Pan. Nao use para erro/tentativa de build deploy (use registrar-tentativa), nem para encerramento de sessao ou backup."
argument-hint: "Informe modulo, tipo de doc e objetivo (ex: arquitetura backend, guia web, relatorio deploy)."
---

# Skill: documentar

Executa documentacao padronizada para o projeto Bot_Pan com foco em pouca friccao e alta rastreabilidade.

## Contexto do Bot_Pan
- Estrutura principal: `apps/backend`, `apps/web`, `apps/mobile`, `docs/`
- A documentacao deve refletir a proposta unificada do projeto
- Use sempre nomes em PT-BR e com foco em execucao e acompanhamento

## Modo eficiente
- Fazer no maximo 2 perguntas curtas: destino da doc e mensagem de commit
- Nao repetir politica inteira na resposta
- Reportar saida curta: arquivo criado/atualizado, indice ajustado e status

## Fluxo minimo obrigatorio
1. Identificar tipo, modulo e pasta alvo.
2. Nomear arquivo:
   - Historico: `CATEGORIA_AAAA-MM-DD_DESCRICAO_CURTA.md`
   - Perene: `DESCRICAO_DO_ASSUNTO.md`
3. Criar ou atualizar documento com cabecalho, sumario executivo e secoes objetivas.
4. Atualizar o `README.md` da pasta de destino se existir.
5. Se for tentativa/build/deploy, usar `registrar-tentativa`.
6. Se houver alteracao funcional relevante, atualizar o checklist de acompanhamento.
7. Versionar as mudancas em `docs/` e perguntar se deseja registrar commit.

## Regras essenciais
- Evitar arquivo solto na raiz de `docs/`.
- Usar nomenclatura clara, preferencialmente em maiusculas e com underscore quando for historico.
- Historicos devem incluir data `AAAA-MM-DD`.
- Nao usar `--force` em tarefas de documentacao.
