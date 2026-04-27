### Registro: Limpeza e restauração do servidor — 2026-04-27

Resumo objetivo
- Remoção de processos e configs antigos do projeto `simp_bot_pan` e restauração do frontend do projeto `Bot_Pan`.

Ações executadas
- Backup criado: `/home/ricardodavid/backups/20260427_102248/simp_bot_pan_20260427_102248.tar.gz`.
- PM2 `pm2-ricardodavid.service` parado e desabilitado (impedia liberação da porta 3691).
- Projeto `/home/ricardodavid/simp_bot_pan` movido para o backup.
- Arquivos de configuração Nginx relacionados a `simp_frontend` arquivados quando presentes.
- `bot_pan_frontend` recriado via `docker compose -f docker-compose.yml -f docker-compose.temp.yml up -d --force-recreate frontend`.

Evidências coletadas
- `bot_pan_backend` status: Up (healthy), expõe porta `3690`.
- `bot_pan_frontend` status: Up e conectado à rede `bot_pan_default` (IP: 172.20.0.4) — Nginx interno funcionando.
- Teste proxy: `curl -I http://127.0.0.1:3691/api/health` retornou `HTTP/1.1 200 OK`.

Comandos relevantes executados
- `sudo systemctl stop pm2-ricardodavid.service`
- `sudo systemctl disable pm2-ricardodavid.service`
- `sudo mv /home/ricardodavid/simp_bot_pan /home/ricardodavid/backups/20260427_102248/`
- `sudo mv /etc/nginx/sites-available/simp_frontend* /home/ricardodavid/backups/20260427_102248/nginx/` (quando aplicavel)
- `cd /home/ricardodavid/deploys/Bot_Pan && docker compose -f docker-compose.yml -f docker-compose.temp.yml up -d --force-recreate frontend`

Observações e recomendações
- DNS público e TLS: testes HTTPS diretos contra `https://172.21.31.167` mostram mismatch de certificado — use `panico.franca.sp.gov.br` e `api-panico.franca.sp.gov.br` com certificados válidos para testes HTTPS externos.
- Backup local criado; recomenda-se copiar o arquivo para storage externo (ex.: sua máquina: Drive E:/backup_servidor_167) via `scp` ou montar SMB.

Próximos passos sugeridos
1. Transferir backup para a sua máquina local (ex.: via `scp` do seu PC).
2. Revisar e remover outros projetos antigos identificados no servidor (fornecerei lista separada).
3. Registrar este evento em ticket de operação e atualizar checklist do projeto.

Arquivo criado por automação em 2026-04-27.

Removed items (2026-04-27):
- `/home/ricardodavid/backups/` (cleaned: preserved only latest `/home/ricardodavid/backups/20260427_102248`)
- `/home/ricardodavid/simp_bot_pan` (moved to backup earlier and now removed)
- `/home/ricardodavid/old_home_items` (removed)

Notas:
- Arquivos importantes foram arquivados previamente em `/home/ricardodavid/backups/20260427_102248`.

Final cleanup (2026-04-27):
- Removido `/home/ricardodavid/backups/20260427_102248` após confirmação de transferência local.
- Removida a pasta `/home/ricardodavid/flutter` (SDK/checkout) e gerado archive prévio em backups.
- Removidos diretórios antigos `/home/ricardodavid/simp_bot_pan` e `/home/ricardodavid/old_home_items`.

Estado atual do servidor (resumo):
- Espaço livre: verificado e aumento após remoção (consulte `df -h ~`).
- Projeto ativo `deploys/Bot_Pan` preservado e `bot_pan_frontend` em execução.
