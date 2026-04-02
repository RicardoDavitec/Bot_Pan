---
name: build-web
description: "Use para build, validação, deploy e troubleshooting do app web do Bot_Pan."
argument-hint: "Informe comando, ambiente e objetivo do web."
---

# Skill: build-web

Executa tarefas de build e deploy do frontend web do Bot_Pan com foco em previsibilidade e documentação.

## Quando usar
- Rodar build do painel web
- Validar env pública e integração com API
- Preparar deploy do web
- Registrar falhas de build do frontend

## Fluxo recomendado
1. Validar env e dependências.
2. Rodar build do web.
3. Conferir integração com backend.
4. Registrar tentativa técnica se houver erro.
5. Atualizar docs de operação quando necessário.

## Regras
- Não misturar com tarefas do backend ou mobile.
- Manter comandos simples e reproduzíveis.
- Se houver falha, usar `registrar-tentativa`.
