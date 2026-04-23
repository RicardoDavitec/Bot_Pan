# Guia de deploy no servidor 172.21.31.167

## Sumário executivo
Guia curto para executar o corte do Bot_Pan no servidor 172.21.31.167 usando o stack local já validado, com portas internas 3690/3691 e acesso externo por proxy 80/443.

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

### 2. Proteger o estado atual
- Salvar `.env`, `docker-compose.yml` e arquivos de proxy
- Registrar imagem/commit em uso
- Tirar snapshot do diretório atual

### 3. Subir a nova base
- Copiar o conteúdo do Bot_Pan para o destino de produção
- Validar variáveis de ambiente
- Rodar `docker-compose config`

### 4. Subir o banco
- Subir apenas o serviço de banco
- Confirmar que o container ficou saudável
- Validar `SELECT 1`

### 5. Subir o backend
- Subir o backend na porta 3690
- Validar `GET /`
- Validar `GET /health`
- Conferir logs de Prisma e bootstrap

### 6. Subir o frontend
- Subir o frontend na porta 3691
- Validar a página inicial
- Testar chamada ao backend

### 7. Ajustar o proxy
- Confirmar o apontamento do proxy 80/443 para 3690/3691
- Validar HTTP e HTTPS
- Checar se o domínio público responde sem erro interno

## Validação mínima
- Banco saudável
- Backend respondendo em 3690
- Frontend respondendo em 3691
- Proxy 80/443 encaminhando corretamente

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
