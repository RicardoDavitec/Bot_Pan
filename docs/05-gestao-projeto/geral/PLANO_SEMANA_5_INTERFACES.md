# Plano da Semana 5 — Interfaces

## Sumário executivo
A Semana 5 concentra a entrada do web e do mobile na camada de interface. A meta é sair da fase puramente estrutural e iniciar fluxos navegáveis, previsíveis e conectados ao backend já validado.

## Objetivo da semana
- Iniciar o painel web administrativo
- Iniciar o app mobile de emergência
- Preparar navegação básica e primeiros fluxos de uso
- Garantir integração inicial com backend sem acoplar lógica desnecessária

## Prioridade de execução
1. Base do painel web
2. Login web
3. Dashboard web
4. Base do mobile
5. Login mobile
6. Home mobile

## Entregas esperadas
### Web
- Layout base
- Login funcional
- Dashboard inicial
- Estrutura para usuários e contatos

### Mobile
- Estrutura base do app
- Login inicial
- Tela home
- Pontos de entrada para pânico, contatos e histórico

## Dependências já resolvidas
- Backend base validado
- Auth, users, contacts e device tokens concluídos
- Panic events, notifications e auditoria básica concluídos
- Banco sincronizado e testado

## Riscos observados
- Evitar expandir escopo visual antes de fechar os fluxos essenciais
- Não iniciar telas complexas sem definir a navegação mínima
- Manter o foco em integração e previsibilidade

## Próximos passos imediatos
- Consolidar o que entra no Dia 21
- Definir se o primeiro corte da semana será web ou mobile
- Revisar quais telas precisam apenas de stub e quais precisam de integração real
