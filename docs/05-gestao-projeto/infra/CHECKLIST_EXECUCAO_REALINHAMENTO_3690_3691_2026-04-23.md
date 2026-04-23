# Checklist de execução — realinhamento 3690/3691 (2026-04-23)

## Sumário executivo
Checklist operacional para consolidar o novo roteamento com legado desabilitado:
- Frontend: `panico.franca.sp.gov.br` -> `172.21.31.167:3691`
- Backend/API: `api-panico.franca.sp.gov.br` -> `172.21.31.167:3690`

## Pré-condições
- [ ] DNS e proxy principal já apontam para `172.21.31.167`
- [ ] Certificados válidos para `panico.franca.sp.gov.br` e `api-panico.franca.sp.gov.br`
- [ ] Repositório `Bot_Pan` atualizado no servidor
- [ ] Variáveis de ambiente revisadas (`CORS_ORIGINS`, `JWT_SECRET`, `DATABASE_URL`)

## Etapa 1 — Backend (3690)
- [ ] Subir backend em `3690`
- [ ] Validar health local: `curl -fsS http://127.0.0.1:3690/health`
- [ ] Validar health público: `curl -fsS https://api-panico.franca.sp.gov.br/health`
- [ ] Conferir logs sem erro de conexão no banco

## Etapa 2 — Frontend (3691)
- [ ] Subir frontend em `3691`
- [ ] Validar página local: `curl -I http://127.0.0.1:3691`
- [ ] Validar página pública: abrir `https://panico.franca.sp.gov.br`
- [ ] Validar login web e chamadas API no navegador

## Etapa 3 — Mobile
- [ ] Garantir `EXPO_PUBLIC_API_URL=https://api-panico.franca.sp.gov.br`
- [ ] Rebuild APK release
- [ ] Instalar APK no dispositivo
- [ ] Validar login no app e envio de evento de pânico

## Etapa 4 — Banco (5432 interno)
- [ ] Confirmar backend conectado ao PostgreSQL interno na rede Docker
- [ ] Validar operações de leitura/escrita essenciais (`auth`, `users`, `panic-events`)

## Etapa 5 — Evidências
- [ ] Registrar evidência de health backend
- [ ] Registrar evidência de tela web autenticada
- [ ] Registrar evidência de login mobile bem-sucedido
- [ ] Atualizar `docs/CHECKLIST.md` e `docs/CHECKLIST_DIA_A_DIA.md` com status final

## Comandos rápidos sugeridos
```bash
# no servidor Bot_Pan
cd /caminho/Bot_Pan

docker-compose pull || true

docker-compose up -d db

docker-compose up -d backend frontend

curl -fsS http://127.0.0.1:3690/health
curl -fsS https://api-panico.franca.sp.gov.br/health
```

## Critério de conclusão
- Frontend e backend acessíveis nos domínios oficiais
- App mobile autenticando via `api-panico.franca.sp.gov.br`
- Sem dependência ativa do sistema legado
