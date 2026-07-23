# Roteiro curto de migração — servidor 172.21.31.167

## Sumário executivo
Roteiro objetivo para levar o Bot_Pan do ambiente local ao servidor 172.21.31.167 com validação em cada camada e caminho de volta imediato.

## Pré-requisitos
- SSH funcionando em `ricardodavid@172.21.31.167 -p 22022`
- Backup completo já gerado
- `.env` do servidor revisado
- Decisão definida para banco, backend e frontend

## Ordem de execução
### 1. Preparar
- Confirmar acesso SSH
- Conferir espaço em disco e containers antigos
- Salvar `.env`, compose e estado atual

### 2. Subir banco
- Iniciar PostgreSQL no compose
- Validar `pg_isready`
- Confirmar acesso interno pela rede do compose

### 3. Subir backend
- Build da imagem
- Subir serviço na porta `3690`
- Testar `curl /` e `curl /health`

### 4. Subir frontend
- Build da imagem
- Subir serviço na porta `3691`
- Validar navegação e consumo da API

### 5. Ajustar DNS
- Revisar `https://panico.franca.sp.gov.br`
- Revisar `http://panico.franca.sp.gov.br`
- Confirmar proxy/transferência de porta

## Teste mínimo por etapa
- SSH responde
- Banco responde
- Backend responde em 3690
- Frontend responde em 3691
- Domínio aponta para o serviço correto

## Rollback curto
### Banco
- Parar o serviço
- Restaurar volume ou dump anterior

### Backend
- Voltar a imagem anterior
- Reverter variáveis e compose

### Frontend
- Desligar o serviço
- Restaurar a URL anterior da API

### DNS
- Voltar a regra anterior de proxy/roteamento

## Critério para seguir adiante
Só avançar para a próxima etapa quando a etapa atual estiver respondendo localmente e externamente, com logs limpos e rollback conhecido.
