# TENTATIVA 2026-05-18 — Build local do web com erro `vite/client` e Docker do frontend OK

## Tentativa executada
- Build local do web:
  - `npm run build --workspace=@bot-pan/web`
- Build Docker do frontend:
  - `docker-compose build frontend`

## Falha ou resultado observado
1. O build local do web falhou com TypeScript:

```text
TS2688: Cannot find type definition file for 'vite/client'.
```

2. O build Docker do frontend concluiu com sucesso usando o mesmo código-fonte atualizado.

## Mudança aplicada
- Nenhuma correção estrutural adicional foi aplicada no web neste ponto.
- O resultado foi classificado como:
  - bloqueio local de ambiente/workspace para `vite/client`;
  - sem bloqueio para imagem Docker do frontend;
  - deploy no servidor pode seguir pelo fluxo de `git pull` + `docker-compose build/up`.

## Impacto prático no plano
- Backend: build local validado com sucesso.
- Frontend: imagem Docker validada com sucesso.
- Deploy no servidor: pode prosseguir com validação pós-subida via containers.

## Próximo item do plano/checklist
1. Commitar e fazer push das alterações.
2. No servidor, executar `git pull origin main` e subir `db`, `backend` e `frontend` com `docker-compose`.
3. Validar `http://localhost:3690/health` e `http://localhost:3691` no host remoto.