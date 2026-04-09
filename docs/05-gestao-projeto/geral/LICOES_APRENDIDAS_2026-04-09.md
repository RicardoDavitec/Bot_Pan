# Lições aprendidas — 2026-04-09

## Sumário executivo
O ciclo atual mostrou que o Bot_Pan já pode ser validado em intranet/local como candidato de release interno, enquanto a Infra pública segue em ajuste. A principal lição é separar claramente o que depende de publicação externa do que já pode avançar com segurança dentro do ambiente de desenvolvimento e compose.

## Contexto
- Backend NestJS e Prisma já estavam consolidados
- Web e mobile puderam avançar em intranet/local
- O painel web precisava apenas de sincronização com o container para refletir a implementação atual
- A validação no browser foi suficiente para confirmar o fluxo principal sem depender do domínio público

## O que funcionou
- Docker Compose ativo com backend, frontend, banco e proxy
- Rebuild do frontend para alinhar a imagem com o HTML atualizado
- Validação de login, usuários, contatos e auditoria no painel web
- Smoke test local e conferência visual no browser
- Manutenção do checklist e da documentação como base de controle

## O que exigia cuidado
- Não assumir que um serviço em execução já está com a versão mais recente do código
- Não tratar deploy como criação do zero quando o ambiente já está rodando
- Não considerar o release candidate público pronto enquanto o DNS/proxy externo continuar divergente
- Não misturar escopo de intranet/local com publicação externa

## Decisões reforçadas
- Continuar avançando web e mobile em intranet/local enquanto a Infra não fecha o caminho público
- Tratar o release candidate interno como referência válida para validação técnica
- Usar o checklist como critério de fechamento e não apenas como registro
- Manter o planejamento de deploy separado do desenvolvimento funcional

## Próximos cuidados
- Consolidar Docker e deploy com verificação objetiva de imagens e containers
- Registrar qualquer divergência entre código e container antes de abrir o browser para validação
- Atualizar a documentação sempre que houver mudança de estado do projeto
- Guardar o caminho público como dependência externa, não como bloqueio do desenvolvimento local

## Resultado prático
O projeto terminou o ciclo com um release candidate interno consolidado, um painel web operacional e uma base clara para retomar o deploy público quando a Infra estabilizar DNS e proxy.
