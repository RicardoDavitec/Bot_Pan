# Troubleshooting — Bot_Pan

## Objetivo
Registrar verificações rápidas para destravar a execução local do Bot_Pan sem depender da Infra pública.

## Quando usar
- backend não sobe
- `/health` falha
- `/docs` não abre
- Prisma não conecta
- Docker Compose não sobe o banco local

## Ordem de diagnóstico
1. Confirmar variáveis de ambiente.
2. Confirmar se o banco local está ativo.
3. Confirmar geração do Prisma.
4. Confirmar porta e host do backend.
5. Confirmar logs do bootstrap.
6. Confirmar resposta de `/health`.

## Casos comuns e correção

### 1. Banco local não sobe
**Sintoma**
- `docker compose up -d db` não deixa o container saudável.

**Verificação**
- `docker compose ps`
- logs do container `db`
- porta local ocupada

**Correção**
- garantir que a porta 5532 esteja livre
- reiniciar o serviço `db`
- conferir variáveis `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB`

### 2. Backend falha ao iniciar
**Sintoma**
- o processo trava no bootstrap ou encerra imediatamente.

**Verificação**
- `DATABASE_URL`
- `JWT_SECRET`
- `PORT`
- `HOST`
- logs de inicialização

**Correção**
- validar o `.env`
- executar `npm run db:push`
- conferir se o banco está respondendo

### 3. `/health` falha
**Sintoma**
- a rota responde erro ou timeout.

**Verificação**
- conexão com PostgreSQL
- Prisma gerado
- logs do backend

**Correção**
- revisar `DATABASE_URL`
- reiniciar backend após o banco ficar saudável
- validar o schema do Prisma

### 4. `/docs` não abre
**Sintoma**
- Swagger não aparece no browser.

**Verificação**
- backend em execução
- porta correta
- host configurado

**Correção**
- subir o backend novamente
- conferir se a porta definida no ambiente bate com a usada localmente

### 5. Erros de request sem contexto
**Sintoma**
- a falha aparece sem rastreabilidade suficiente.

**Verificação**
- `x-request-id`
- logs do filtro global de exceções
- resposta da API

**Correção**
- confirmar que o middleware de request ID está ativo
- revisar o payload de erro retornado pelo backend

## Critério de saída do troubleshooting
- backend sobe sem erro de bootstrap
- banco responde localmente
- `/health` fica estável
- `/docs` abre normalmente
- logs mostram o request ID e a falha, quando houver

## Próximo passo depois do troubleshooting
- seguir para o fechamento do checklist de produção.
