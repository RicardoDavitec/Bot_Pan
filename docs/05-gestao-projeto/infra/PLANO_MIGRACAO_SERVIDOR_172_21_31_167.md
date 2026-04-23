# Plano de migração para o servidor 172.21.31.167

## Sumário executivo
Este documento organiza a migração do ambiente local do Bot_Pan para o servidor 172.21.31.167 com foco em previsibilidade, validação por etapas e retorno rápido em caso de falha.

A referência principal usada para montar este plano foi o material operacional do projeto simp_bot_pan, especialmente os documentos de deploy remoto, correção de backend em servidor e execução via terminal SSH, além do compose com backend, frontend e PostgreSQL em portas dedicadas.

## Objetivo
- Levar o backend para a porta 3690 via Docker Compose
- Levar o frontend para a porta 3691 via Docker Compose
- Subir PostgreSQL apenas na rede interna do Docker Compose
- Validar o acesso por DNS em https://panico.franca.sp.gov.br e http://panico.franca.sp.gov.br
- Manter caminho claro de rollback em cada fase

## Referências de cuidado usadas na análise
### Referências do simp_bot_pan
- DEPLOY_SERVIDOR.md
- MANUAL_FIX_SERVER_BACKEND.md
- RUN_ON_SERVER_TERMINAL.md
- docker-compose.yml
- Dockerfile.backend
- Dockerfile.frontend
- README.md

### Referências internas do Bot_Pan
- apps/backend/package.json
- apps/backend/prisma/schema.prisma
- docs/CHECKLIST_DIA_A_DIA.md
- docs/CHECKLIST.md

## Estado atual inferido
### Backend
- Já existe build local validado
- Já existe saúde básica via controller de health
- Já existe schema Prisma sincronizado localmente
- A próxima etapa é containerizar com variáveis de produção e porta 3690

### Frontend
- O aplicativo web ainda não foi iniciado no repositório Bot_Pan
- A migração depende de definir primeiro o stack do frontend e a porta 3691
- É preciso decidir se o frontend será apenas build estático ou servidor Node/Next com Docker

### Banco
- O schema já inclui as entidades necessárias para o fluxo central
- A base local foi validada com `db push`
- Para produção, a decisão crítica é entre recriar o schema em vazio ou restaurar a partir de dump/snapshot controlado
- O banco não deve disputar a porta host com a stack legada; o acesso deve ocorrer via rede interna do compose

### DNS
- O DNS já aponta para o destino público, mas há indícios de erro interno e falha de transferência de porta
- Isso sugere que existe uma etapa de proxy/reverse proxy ou roteamento ainda incompleta
- Não assumir que DNS por si só resolve a publicação; validar também proxy e porta real do serviço

## Estratégia recomendada
A migração deve ocorrer em camadas, com validação ao final de cada camada.

1. Preparar backup e ponto de retorno
2. Confirmar contratos de ambiente e portas
3. Subir banco e validar persistência
4. Subir backend e validar health
5. Subir frontend e validar acesso
6. Ajustar DNS/proxy
7. Fechar com testes de navegação e rollback documentado

## Plano passo a passo
### Fase 0 — Preparação segura
1. Congelar a janela de mudança.
2. Confirmar acesso SSH ao servidor com o terminal já aberto.
3. Registrar o estado atual do servidor, portas e containers ativos.
4. Fazer backup do código, `.env` e banco antes de qualquer substituição.
5. Definir se o deploy será feito em pasta nova ou sobre instalação existente.

**Teste desta fase**
- SSH responde
- Pasta do projeto existe
- Backup foi gerado e conferido

**Rollback desta fase**
- Nenhuma mudança em produção ainda; apenas abandonar a tentativa e preservar o backup

### Fase 1 — Contratos de ambiente
1. Consolidar `.env` do servidor com as variáveis obrigatórias.
2. Validar variáveis do PostgreSQL.
3. Validar `DATABASE_URL`, `PORT`, `NODE_ENV` e eventuais variáveis do frontend.
4. Confirmar se o backend vai ler banco local do compose ou banco externo.
5. Confirmar se o frontend vai consumir API interna do servidor ou URL pública.

**Teste desta fase**
- Arquivo de ambiente carregado sem variáveis faltantes
- URLs resolvem para o alvo correto

**Rollback desta fase**
- Restaurar o `.env` anterior ou voltar ao arquivo salvo do backup

### Fase 2 — Banco PostgreSQL
1. Subir apenas o serviço do banco.
2. Confirmar que a porta 5432 está exposta corretamente pelo compose.
3. Validar `pg_isready` dentro do container.
4. Rodar migrações ou `db push` somente quando o banco estiver pronto.
5. Confirmar integridade básica com consulta simples.

**Teste desta fase**
- `pg_isready` retorna pronto
- `SELECT 1` funciona
- Schema esperado existe
- O banco responde via rede interna do compose, sem necessidade de porta publicada no host

**Rollback desta fase**
- Parar o container do banco
- Restaurar volume ou dump anterior, se a migração tiver alterado dados de forma indevida

### Fase 3 — Backend 3690
1. Construir a imagem do backend.
2. Subir o backend com dependência do banco saudável.
3. Validar `/` e `/health` localmente no servidor.
4. Confirmar logs sem erro de ambiente, Prisma ou conexão.
5. Testar o backend externamente pela porta 3690.

**Teste desta fase**
- `curl http://localhost:3690/health` no servidor
- `curl http://localhost:3690/health` no servidor
- `curl http://172.21.31.167:3690/health` do lado externo
- Logs sem crash loop

**Rollback desta fase**
- `docker compose down` do backend
- Voltar para a imagem/commit anterior
- Se necessário, preservar o banco e trocar apenas a camada de aplicação

### Fase 4 — Frontend 3691
1. Definir a estratégia do frontend no Bot_Pan.
2. Criar o compose do frontend e expor a porta 3691.
3. Ajustar a URL da API pública apontando para o backend do servidor.
4. Validar build e start do frontend.
5. Confirmar navegação mínima e consumo da API.

**Teste desta fase**
- Página inicial responde na porta 3691
- Frontend consegue chamar o backend
- Sem erro de CORS ou variáveis públicas

**Rollback desta fase**
- Desligar só o serviço frontend
- Reverter a variável da API para o valor anterior
- Voltar ao build anterior, se necessário

### Fase 5 — DNS e publicação pública
1. Revisar o caminho do DNS até o serviço real.
2. Identificar se existe proxy reverso, balanceador ou redirecionamento de porta.
3. Confirmar que o domínio público aponta para o serviço correto.
4. Validar HTTP e HTTPS separadamente.
5. Corrigir erro interno aparente antes de considerar o acesso público pronto.

**Teste desta fase**
- `http://panico.franca.sp.gov.br` responde conforme esperado
- `https://panico.franca.sp.gov.br` termina com resposta válida ou erro conhecido e documentado
- O fluxo de transferência de porta não quebra o acesso

**Rollback desta fase**
- Reverter a regra de DNS/proxy para o estado anterior
- Manter acesso interno pelo IP/porta enquanto o DNS é ajustado

## Sequência de testes recomendada
1. SSH no servidor
2. Verificar espaço em disco e containers existentes
3. Conferir `.env`
4. Subir PostgreSQL
5. Validar banco
6. Subir backend
7. Validar health
8. Subir frontend
9. Validar rota pública
10. Testar DNS
11. Registrar resultados

## Caminho de rollback rápido
### Nível 1 — serviço isolado
- Parar apenas o serviço alterado
- Voltar a imagem anterior
- Reapontar a variável de ambiente para o valor conhecido

### Nível 2 — stack parcial
- Executar `docker compose down`
- Subir apenas banco + backend estáveis
- Reverter o frontend ou a rota DNS

### Nível 3 — restauração completa
- Restaurar backup de código e `.env`
- Restaurar banco por dump
- Reverter compose e DNS para a última versão estável

## Critérios para liberar a migração
- Banco está saudável
- Backend responde em 3690
- Frontend responde em 3691
- DNS não rompe o acesso externo
- Existe rollback testado e documentado
- A equipe sabe qual comando voltar se algo falhar

## Pendências para fechar antes do deploy real
- Definir o compose do Bot_Pan no padrão do servidor
- Definir se o frontend será Node/Next ou build estático atrás de proxy
- Definir o método de migração do banco: seed, dump ou migração incremental
- Confirmar o proxy/roteamento do domínio público
- Escolher um ponto de restauração antes da primeira subida
