# TENTATIVA 2026-05-18 — Deploy remoto bloqueado por SSH `No route to host`

## Tentativa executada
- Após documentar o estado atual, buildar backend e imagens Docker, foi iniciada a etapa de atualização remota no servidor `172.21.31.167`.
- Comando executado:

```bash
ssh -o BatchMode=yes -p 22022 ricardodavid@172.21.31.167 'pwd && (cd ~/Bot_Pan 2>/dev/null || cd ~/bot_pan 2>/dev/null || cd ~/simp_bot_pan 2>/dev/null || exit 12) && echo ---REPO--- && pwd && git rev-parse --abbrev-ref HEAD && git rev-parse --short HEAD && docker-compose ps'
```

## Falha ou resultado observado
- A conexão falhou antes de alcançar o host remoto.

```text
ssh: connect to host 172.21.31.167 port 22022: No route to host
```

## Mudança aplicada
- Nenhuma mudança foi aplicada no servidor.
- O commit já foi publicado no remoto:
  - `2387537` — `✨ feat(notificacoes): integrar sms receipts e deploy servidor_18-05-26_08:51`
- O procedimento operacional foi documentado em:
  - `docs/05-gestao-projeto/infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md`

## Estado pronto para retomada
- Backend local: build validado.
- Docker backend: build validado.
- Docker frontend: build validado.
- Repositório remoto: atualizado em `origin/main`.
- Pendência única: restabelecer acesso SSH ao servidor.

## Próximo item do plano/checklist
1. Restabelecer conectividade SSH para `172.21.31.167:22022`.
2. Executar no servidor:

```bash
cd ~/Bot_Pan
git pull origin main
docker-compose up -d db
docker-compose run --rm backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma
docker-compose up -d backend
docker-compose up -d frontend
docker-compose ps
curl -fsS http://localhost:3690/health
curl -I http://localhost:3691
```

3. Fazer `docker-compose restart backend frontend` apenas se a versão nova já tiver subido e ainda houver necessidade operacional.