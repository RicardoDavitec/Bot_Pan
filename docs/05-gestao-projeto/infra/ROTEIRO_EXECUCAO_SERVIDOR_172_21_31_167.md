# Roteiro de execução no servidor 172.21.31.167

## Sumário executivo
Roteiro curto e executável para o corte do Bot_Pan no servidor 172.21.31.167, com foco em parar a incerteza, subir a nova pilha, testar e voltar rápido se precisar.

## Pré-condição
- Backup completo já realizado
- Commit e push concluídos
- Compose do Bot_Pan validado localmente
- Acesso SSH aberto em outra janela VS Code

## Ordem prática
### 1. Identificar o estado atual
- Entrar no servidor via SSH
- Verificar o diretório do projeto
- Listar containers ativos
- Confirmar quais portas já estão ocupadas

### 2. Proteger o estado anterior
- Salvar `.env`, `docker-compose.yml` e qualquer arquivo de proxy/rota
- Registrar o hash ou imagem atual em uso
- Tirar snapshot rápido da pasta de produção atual

### 3. Preparar o novo stack
- Copiar o repositório Bot_Pan para o destino de produção
- Garantir que o compose aponta para:
  - PostgreSQL interno no compose
  - Backend em 3790
  - Frontend em 3791
- Validar variáveis de ambiente do servidor

### 4. Subir banco
- Subir somente o banco primeiro
- Confirmar `pg_isready`
- Testar `SELECT 1`
- Não publicar a porta do banco no host se houver conflito com outra stack ativa

### 5. Subir backend
- Subir o backend
- Testar `GET /`
- Testar `GET /health`
- Verificar logs de Prisma e bootstrap

### 6. Subir frontend
- Subir o frontend
- Confirmar resposta na porta 3791
- Validar se a navegação básica abre sem erro

### 7. Ajustar DNS
- Confirmar que `http://panico.franca.sp.gov.br` aponta para o serviço certo
- Confirmar que `https://panico.franca.sp.gov.br` não está barrando a transferência de porta
- Revisar se existe reverse proxy ou NAT ainda incompleto

## Critérios de sucesso
- Banco responde
- Backend responde em 3790
- Frontend responde em 3791
- DNS alcança o serviço correto
- Logs limpos

## Rollback rápido
### Se o banco falhar
- Parar o banco novo
- Voltar o volume anterior ou dump anterior
- Repetir validação

### Se o backend falhar
- Reverter a imagem ou o commit
- Voltar o `.env` anterior
- Manter o banco intacto

### Se o frontend falhar
- Desligar só o serviço frontend
- Voltar para a versão anterior da interface

### Se o DNS falhar
- Reverter a regra de proxy/roteamento
- Manter acesso interno por IP e porta até corrigir

## Regra de corte
Não seguir para a próxima camada enquanto a camada atual não responder em teste local e externo.
