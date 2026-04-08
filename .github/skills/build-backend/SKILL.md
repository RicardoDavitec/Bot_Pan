---
name: build-backend
description: "Use para build, validação, deploy e troubleshooting do app backend do Bot_Pan."
argument-hint: "Informe comando, ambiente e objetivo do backend."
---

# Skill: build-backend

Executa tarefas de build e deploy do backend do Bot_Pan com foco em rastreabilidade e segurança.

## Quando usar
- Rodar build do backend
- Validar TypeScript, testes e migrações
- Preparar deploy do backend
- Registrar falhas de compilação ou integração

## Fluxo recomendado
1. Validar variáveis de ambiente.
2. Executar build e testes do backend.
3. Conferir health check e logs.
4. Registrar tentativa técnica se houver erro.
5. Atualizar docs de setup ou compilação quando necessário.

## Regras
- Preferir o build limpo e reprodutível.
- Não misturar com tarefa de frontend ou mobile.
- Se houver falha, usar `registrar-tentativa`.

## Saida padrao esperada
- Resultado objetivo da acao
- Estado atual do plano/checklist
- Proximo item do plano
- Ideias extras apenas se nao desviarem do fluxo principal

## Ordem fixa de saida
1. Resultado objetivo
2. Estado do plano/checklist
3. Proximo passo
4. Extras opcionais alinhados ao plano
