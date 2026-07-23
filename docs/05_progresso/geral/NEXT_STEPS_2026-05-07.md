# NEXT STEPS — 2026-05-07

Contexto
-------
Baseado nas mudanças registradas em 2026-05-06 (deploy backend, baseline Prisma, endpoints e ajustes de auth) e no relatório `oncoto_oncovo` gerado em 2026-05-07.

Prioridades imediatas (ordem por impacto)
---------------------------------------

1) Infra / Produção — verificar checklist de produção e itens bloqueados por Infra
   - Ação: levantar itens pendentes no `docs/CHECKLIST.md` e mapear bloqueios (DNS, proxy, certificados).
   - Responsável sugerido: Equipe Infra
   - Prazo recomendado: 24h
   - Checks rápidos: `curl -sS http://127.0.0.1:3690/health` e revisar logs PM2 (`pm2 logs bot_pan_backend`).

2) Autorização / Segurança — propagar `Roles`/`RolesGuard` nas rotas administrativas
   - Ação: aplicar guards em `contacts`, `devices`, `panic-events` e criar testes mínimos de autorização.
   - Responsável sugerido: Backend (owner: `@backend-team`)
   - Prazo recomendado: 48h

3) Contrato API & testes de integração — formalizar contrato e executar testes
   - Ação: publicar especificação dos endpoints críticos (`/auth/register`, `/contacts/*`, `/devices/sync`, `/panic-events`) e rodar testes de contrato + unitários críticos.
   - Responsável sugerido: Backend + QA
   - Prazo recomendado: 72h

4) Docs & rastreabilidade — comitar baseline e instruções de rollback; atualizar checklist operacional
   - Ação: comitar `apps/backend/prisma/migrations/*`, gerar `docs/` com passo a passo de rollback e anexar evidências de build/test.
   - Responsável sugerido: Dev que fez o deploy (owner: `@autor-do-commit`)
   - Prazo recomendado: 24h

5) Web admin — integrar esqueleto UI e proteger rota admin
   - Ação: ligar `apps/web/src/admin/config.tsx` ao backend e aplicar autenticação/role `ADMIN` na rota.
   - Responsável sugerido: Frontend
   - Prazo recomendado: 72h

Ações operacionais de curto prazo (rápido a executar)
-----------------------------------------------------
- Rodar smoke test público e coletar logs (responsável: DevOps). Comando de verificação básica: `curl -sS http://127.0.0.1:3690/health`.
- Garantir push de docs e baseline com mensagem de commit seguindo padrão em `AGENTS.md`.

Riscos identificados
--------------------
- Dependência de Infra (DNS/proxy) bloqueia rollout público. Plano paralelo recomendado: priorizar tarefas que não dependem de Infra.
- Autorizações parcialmente implementadas podem expor rotas administrativas até serem propagadas.

Sugestão de próximos entregáveis (para a próxima sessão)
------------------------------------------------------
1. Checklist de produção com itens bloqueados marcados e responsável por cada item.
2. PR com implementação de `RolesGuard` nas rotas administrativas + testes.
3. Artefato de contrato API publicado (OpenAPI/YAML ou documento) e scripts de verificação.

Observação final
----------------
Este arquivo é um resumo operacional para execução imediata. Se quiser, crio issues/PRs para os três primeiros itens e atribuo responsáveis sugeridos.
