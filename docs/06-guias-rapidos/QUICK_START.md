# Quick start — Bot_Pan

## Objetivo
Subir rapidamente a base local do Bot_Pan para desenvolvimento e validação enquanto a Infra finaliza o caminho público.

## Escopo atual
- backend NestJS + Prisma: pronto para execução local
- web: ainda em construção
- mobile: ainda em construção
- infra pública: ainda em validação

## Pré-requisitos
- Node.js 20+
- npm
- Docker e Docker Compose, se for usar PostgreSQL local pelo compose

## Caminho rápido recomendado

### 1. Instalar dependências
```bash
npm install
```

### 2. Subir o banco local
```bash
docker compose up -d db
```

### 3. Preparar o backend
Verificar as variáveis mínimas no ambiente local:
- `DATABASE_URL`
- `JWT_SECRET`
- `PORT`
- `HOST`
- `CORS_ORIGINS`

### 4. Aplicar o schema do Prisma
```bash
npm run db:push
```

### 5. Subir o backend em modo desenvolvimento
```bash
npm run dev:backend
```

### 6. Validar a aplicação
- `GET /health`
- `GET /docs`
- conferir logs de inicialização e request ID

## O que já deve funcionar
- bootstrap do backend
- health check com consulta ao banco
- Swagger em `/docs`
- tratamento padrão de erros com request ID

## O que ainda não entra neste quick start
- publicação pública final em domínio da Infra
- fluxo completo de web em produção
- fluxo completo de mobile em produção

## Troubleshooting rápido
- Se o banco não subir, revisar `docker compose ps` e os logs do container `db`.
- Se o backend falhar ao iniciar, revisar `DATABASE_URL` e se o Prisma já foi gerado.
- Se `/health` falhar, revisar conexão com o PostgreSQL e as variáveis de ambiente.
- Se `/docs` não abrir, revisar se o backend subiu na porta definida.

## Critério de sucesso local
- backend respondendo em `/health`
- Swagger acessível em `/docs`
- banco conectado
- logs sem erro de bootstrap

## Próximo passo depois do quick start
- seguir para o troubleshooting detalhado e depois para a consolidação do checklist de produção.
