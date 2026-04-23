# Checklist de corte — servidor 172.21.31.167

## Sumário executivo
Checklist operacional para executar o corte do Bot_Pan no servidor 172.21.31.167 com portas internas 3690/3691 e proxy externo em 80/443.

## Antes de começar
- [ ] SSH aberto no servidor
- [ ] Backup completo conferido
- [ ] Commit/push já realizados
- [ ] Stack local validada
- [ ] Informações de Infra confirmadas para proxy 80/443

## Passo 1 — Estado atual
- [ ] Entrar no servidor
- [ ] Identificar a stack legada
- [ ] Salvar `.env`, compose e proxy atual
- [ ] Registrar commit/imagem em uso

## Passo 2 — Nova base
- [ ] Copiar o Bot_Pan para o destino de produção
- [ ] Validar arquivos de ambiente
- [ ] Executar `docker-compose config`

## Passo 3 — Banco
- [ ] Subir apenas o banco
- [ ] Confirmar saúde do container
- [ ] Validar `SELECT 1`

## Passo 4 — Backend
- [ ] Subir backend na porta 3690
- [ ] Validar `GET /`
- [ ] Validar `GET /health`
- [ ] Conferir logs de boot e Prisma

## Passo 5 — Frontend
- [ ] Subir frontend na porta 3691
- [ ] Validar resposta da página inicial
- [ ] Testar consumo do backend

## Passo 6 — Proxy
- [ ] Confirmar proxy 80/443 para 3690/3691
- [ ] Validar HTTP
- [ ] Validar HTTPS
- [ ] Checar ausência de erro interno

## Rollback
- [ ] Banco: restaurar volume ou dump anterior
- [ ] Backend: voltar imagem anterior
- [ ] Frontend: desligar serviço novo
- [ ] Proxy: restaurar regra anterior

## Critério de encerramento
- [ ] Banco saudável
- [ ] Backend respondendo
- [ ] Frontend respondendo
- [ ] Proxy público funcionando
- [ ] Rollback conhecido e documentado
