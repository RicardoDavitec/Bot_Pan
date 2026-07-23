# Guia de deploy no servidor 172.21.31.167

## Sumário executivo
Guia curto para executar o corte do Bot_Pan no servidor 172.21.31.167 usando o stack local já validado, com portas internas 3690/3691 e acesso externo por proxy 80/443.

## Estado atual consolidado
- Backend com worker de receipts Expo e limpeza automática de token inválido.
- Backend com escalonamento por SLA configurável no menu `Configurações do Sistema`.
- Fallback SMS configurável por variáveis de ambiente do backend.
- Alterações de backend, web administrativa e `docker-compose.yml` precisam chegar ao servidor sempre via `git push` seguido de `git pull` no host remoto.
- A subida e o restart dos containers devem ser executados diretamente no servidor.

## Premissas
- O backup completo já foi realizado
- O commit/push já foi feito
- O compose local já foi validado
- O banco não publica mais 5432 no host
- O banco do Bot_Pan está publicado no host em `5532->5432`
- O frontend responde em 3691 e o backend em 3690
- O acesso externo segue por proxy 80/443

## Registro operacional validado
- Backend ativo no host: `3690->3690`
- Postgres do Bot_Pan ativo no host: `5532->5432`
- Porta `5535` pertence a outro stack e deve ser ignorada neste projeto

## Ordem de execução no servidor
### 1. Entrar no servidor
- Abrir a janela SSH já existente
- Ir para a pasta do projeto no servidor
- Confirmar que a stack antiga está identificada antes de mexer

Comando de referência:

```bash
ssh -p 22022 ricardodavid@172.21.31.167
cd ~/Bot_Pan
```

### 1.1 Confirmar estado atual antes do pull

```bash
git status --short
git rev-parse --short HEAD
docker-compose ps
```

### 2. Proteger o estado atual
- Salvar `.env`, `docker-compose.yml` e arquivos de proxy
- Registrar imagem/commit em uso
- Tirar snapshot do diretório atual

Comandos mínimos:

```bash
mkdir -p backups/manual
cp -f .env backups/manual/.env.$(date +%Y%m%d_%H%M%S) 2>/dev/null || true
cp -f docker-compose.yml backups/manual/docker-compose.$(date +%Y%m%d_%H%M%S).yml 2>/dev/null || true
docker-compose ps > backups/manual/compose-ps.$(date +%Y%m%d_%H%M%S).txt
git rev-parse HEAD > backups/manual/git-head.$(date +%Y%m%d_%H%M%S).txt
```

### 3. Subir a nova base
- Executar `git pull` no servidor a partir do branch publicado
- Validar variáveis de ambiente
- Rodar `docker-compose config`

Comandos:

```bash
git pull origin main
docker-compose config >/dev/null
```

### 3.1 Variáveis obrigatórias para integração SMS (Twilio)

No `.env` do servidor (mesmos nomes do `docker-compose.yml`):

```bash
SMS_ENABLED=true
SMS_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SMS_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SMS_MESSAGING_SERVICE_SID=MGxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Validar credenciais **no servidor** após deploy:

```bash
./scripts/test_sms_twilio.sh --env-file .env
./scripts/test_sms_twilio.sh --env-file .env --send --to +55DDDNUMERO
curl -fsS http://localhost:3690/health | jq .sms
# Esperado: "enabled": true, "configured": true, "ready": true
```

Guia completo Twilio (HTTP 400, Messaging Service, trial): [`GUIA_SMS_TWILIO_PRODUCAO.md`](../../06-guias-rapidos/GUIA_SMS_TWILIO_PRODUCAO.md)

Se a homologação ainda não estiver concluída, manter `SMS_ENABLED=false` para subir sem disparo externo.

### 4. Subir o banco
- Subir apenas o serviço de banco
- Confirmar que o container ficou saudável
- Validar `SELECT 1`

Comandos:

```bash
docker-compose up -d db
docker-compose exec -T db pg_isready -U "${POSTGRES_USER:-botpan}" -d "${POSTGRES_DB:-botpan}"
```

### 4.1 Rodar migrations do Prisma no servidor

```bash
docker-compose run --rm backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma
```

### 5. Subir o backend
- Subir o backend na porta 3690
- Validar `GET /`
- Validar `GET /health`
- Conferir logs de Prisma e bootstrap

Comandos:

```bash
docker-compose up -d backend
curl -fsS http://localhost:3690/health
docker-compose logs --no-color --tail=80 backend
```

### 5.1 Restart do backend quando necessário
- Usar restart apenas depois do `up -d` ter aplicado a versão nova.
- Comando:

```bash
docker-compose restart backend
```

### 6. Subir o frontend
- Subir o frontend na porta 3691
- Validar a página inicial
- Testar chamada ao backend

Comandos:

```bash
docker-compose up -d frontend
curl -I http://localhost:3691
docker-compose logs --no-color --tail=80 frontend
```

### 6.1 Restart do frontend quando necessário

```bash
docker-compose restart frontend
```

### 6.2 Restart conjunto da stack principal
Usar somente se a atualização exigir reciclagem completa dos serviços:

```bash
docker-compose restart db backend frontend
```

### 7. Ajustar o proxy
- Confirmar o apontamento do proxy 80/443 para 3690/3691
- Validar HTTP e HTTPS
- Checar se o domínio público responde sem erro interno

## Validação mínima
- Banco saudável
- Backend respondendo em 3690
- Frontend respondendo em 3691
- Proxy 80/443 encaminhando corretamente

Comandos de validação rápida:

```bash
docker-compose ps
curl -fsS http://localhost:3690/health
curl -I http://localhost:3691
```

Validação externa, quando o proxy estiver alinhado:

```bash
curl -fsS https://api-panico.franca.sp.gov.br/health
curl -I https://panico.franca.sp.gov.br/
```

## Ordem operacional obrigatória desta atualização
1. Documentar estado atual e procedimento.
2. Build local dos módulos alterados.
3. Commitar e fazer `git push origin main`.
4. Entrar no servidor via SSH.
5. Executar `git pull origin main`.
6. Subir `db`.
7. Rodar `prisma migrate deploy`.
8. Subir `backend`.
9. Subir `frontend`.
10. Executar `restart` apenas se necessário.
11. Validar health, página inicial e logs.

## Rollback rápido
### Banco
- Parar o serviço novo
- Restaurar o volume ou dump anterior

### Backend
- Voltar para a imagem anterior
- Reverter o `docker-compose.yml` se necessário

### Frontend
- Desligar o serviço novo
- Voltar o proxy para a rota anterior

### Proxy
- Reverter a regra de 80/443 para o destino estável anterior

## Critério de avanço
Não seguir para a próxima etapa sem log limpo e resposta confirmada da camada atual.
