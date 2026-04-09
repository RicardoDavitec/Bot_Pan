# Plano da Semana 5 — Interfaces

## Sumário executivo
A Semana 5 concentra a entrada do web e do mobile na camada de interface. O marco executivo já contempla mocks visuais e integração parcial com o backend validado; o que segue neste plano é a evolução funcional das telas e da navegação.

## Objetivo da semana
- Consolidar o painel web administrativo a partir dos mocks já criados
- Consolidar o app mobile de emergência a partir dos mocks já criados
- Preparar navegação básica e primeiros fluxos de uso
- Garantir integração inicial com backend sem acoplar lógica desnecessária
- Manter o web em base simples enquanto a navegação e o contrato da API amadurecem

## Prioridade de execução
1. Base do painel web
2. Login web
3. Dashboard web
4. Base do mobile
5. Login mobile
6. Home mobile

## Diretriz de tecnologia para o web
- Usar HTML simples apenas como base de prototipação e validação visual
- Migrar para Next.js quando houver estabilidade mínima de:
	- login
	- dashboard
	- usuários
	- auditoria
	- contrato da API
- Evitar migração antecipada para Next.js antes de fechar a navegação e as decisões de interface

## Entregas esperadas
### Web
- Layout base em HTML para prototipação
- Login com integração ao backend validado
- Dashboard inicial como mock navegável
- Estrutura para usuários e contatos em evolução
- Mock visual criado em [apps/web/public/index.html](../../../apps/web/public/index.html)

### Mobile
- Estrutura base do app em HTML para prototipação
- Login inicial com integração ao backend validado
- Tela home
- Pontos de entrada para pânico, contatos e histórico
- Reorientação para atendimento de emergência em saúde de pacientes de alto risco
- O botão do pânico permanece como recurso inicial, mas não como único objetivo do produto
- Mock visual criado em [apps/mobile/public/index.html](../../../apps/mobile/public/index.html)

## Dependências já resolvidas
- Backend base validado
- Auth, users, contacts e device tokens concluídos
- Panic events, notifications e auditoria básica concluídos
- Banco sincronizado e testado

## Riscos observados
- Evitar expandir escopo visual antes de fechar os fluxos essenciais
- Não iniciar telas complexas sem definir a navegação mínima
- Manter o foco em integração e previsibilidade
- Não migrar o painel para Next.js antes de validar a base funcional das telas essenciais
- Não restringir o aplicativo ao botão do pânico se o caso de uso principal já indicar atendimento em saúde de alto risco

## Próximos passos imediatos
- Consolidar o que entra no Dia 21
- Definir se o primeiro corte da semana será web ou mobile
- Revisar quais telas precisam apenas de stub e quais precisam de integração real
- Confirmar o momento ideal para a migração do web para Next.js após a estabilização dos fluxos essenciais
- Evoluir a navegação a partir dos mocks já criados
- Exibir a origem do cadastro de forma explícita na interface web e mobile
- Diferenciar visualmente cadastro assistido, convite e autocadastro no fluxo de entrada

## Estado atual da implementação
- O painel web já possui login, dashboard inicial, cadastro assistido, consulta de usuários e contatos com integração ao backend.
- O app mobile já possui home, login, cadastro e navegação básica com rastreio da origem do cadastro.
- A execução segue adequada para ambiente de intranet/local enquanto a Infra finaliza o acesso público.
