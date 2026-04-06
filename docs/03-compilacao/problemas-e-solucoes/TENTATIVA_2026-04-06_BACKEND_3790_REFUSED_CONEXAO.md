# Tentativa técnica — backend 3790 recusou conexão

## Resumo executivo
Durante a preparação da migração para o servidor 172.21.31.167, o acesso local esperado em `localhost:3790` não respondeu como previsto. A investigação apontou um possível problema no build do container do backend, especialmente na etapa de instalação de workspaces do monorepo.

## Sintoma observado
- `localhost:3790` recusou conexão
- O backend não ficou acessível na porta esperada após a troca de stack

## Hipótese principal
O `Dockerfile.backend` copiava apenas o manifest do backend antes do `npm ci`, mas o repositório usa workspaces e o instalador precisa enxergar também os manifests de `apps/web` e `apps/mobile`.

## Diagnóstico confirmado
Após validar o build e tentar subir o stack localmente, surgiram dois problemas reais:

1. A porta `5432` já estava ocupada no host, impedindo o PostgreSQL de subir com mapeamento publicado.
2. O backend falhou inicialmente por apontar para `apps/backend/dist/main`, enquanto o build do Nest gera `apps/backend/dist/src/main`.
3. Depois disso, a injeção de `AuditService` exigiu import explícito de `AuditModule` nos módulos `NotificationsModule` e `PanicEventsModule`.

## Correção aplicada
- Atualizado `Dockerfile.backend` para copiar os manifests de todos os workspaces antes do `npm ci`
- Removida a publicação da porta do PostgreSQL no host para evitar conflito com a stack legada
- Corrigido o ponto de entrada do backend para `apps/backend/dist/src/main`
- Importado `AuditModule` em `NotificationsModule` e `PanicEventsModule`

## Efeito esperado
- O build do backend passa a conseguir resolver os workspaces do monorepo
- O container deve subir corretamente e expor a porta `3790`
- O banco passa a rodar apenas na rede interna do compose, sem conflito de porta no host

## Próximo passo
- Migrar a mesma estrutura para o servidor 172.21.31.167 e validar o proxy 80/443 apontando para 3790/3791
- Se houver nova recusa, coletar logs do container e revisar variáveis de ambiente do servidor

## Impacto no checklist
- Se o backend voltar a falhar ao iniciar, reabrir a validação da fase de banco/backend antes de seguir para proxy e DNS
