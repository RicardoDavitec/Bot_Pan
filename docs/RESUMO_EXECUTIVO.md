# Resumo executivo — Bot_Pan

## Situação atual
O projeto Bot_Pan está em fase de estruturação documental e operacional. A base estratégica já foi definida e o repositório passou a refletir uma proposta unificada com foco em monorepo, backend seguro, web administrativa, mobile de emergência e documentação por camadas.

## Direção adotada
- BotPanLea como base técnica e de produção
- simp_bot_pan como base documental e operacional
- prazo máximo de 6 semanas para o primeiro ciclo completo
- regime de execução de 8 horas por dia
- elasticidade máxima de 10% apenas em bloqueios críticos

## Status atual resumido
- Estrutura de projeto criada
- Documentação principal criada
- Skills adaptados para Bot_Pan
- `AGENTS.md` criado
- Skills por app criados
- Fluxo de commit e checklist operacional definidos
- Checklist consolidado com status por fase
- **Migração do Docker para o servidor remoto 172.21.31.167 concluída**
- Painel web: HTML simples como etapa de prototipação; Next.js somente após estabilização dos fluxos centrais
- App mobile: reorientação para atendimento de emergência em saúde de pacientes de alto risco
- Botão do pânico consolidado como braço da plataforma de emergência em saúde
- Escopo consolidado em um único produto de emergência em saúde com módulos assistenciais e operacionais
- Mocks visuais iniciais criados para web e mobile, com integração parcial real aos endpoints de auth e health
- Plano de retomada do deploy definido para quando a Infra estabilizar DNS e proxy
- Domínio público ainda diverge do backend esperado; há conflito de redirecionamento e a aplicação pública exposta é a simp_bot_pan, com `/api/health` indo para `/login`
- Candidato de release interno consolidado com painel web operacional, app mobile de base e validação de browser concluída

## Progresso geral
- **31 de 37 itens concluídos**
- **83,8% de progresso global**

## Próximos focos
1. Consolidar Docker e deploy
2. Registrar lições aprendidas
3. Fechar documentação final
4. Revisar checklist de produção
5. Refinar a navegação e o contrato de consumo das interfaces

## Observação
Este resumo deve ser atualizado à medida que o projeto avançar, especialmente após cada fechamento de fase.
