# Fontes — operador 0.1.0-homologacao

Não publique este arquivo. O guia restrito não leva caminho nem hash no rodapé (D21).

| # | Afirmação | Fonte | Situação |
|---|-----------|-------|----------|
| 1 | Painel só OPERADOR e ADMIN_MASTER | `apps/web/src/main.tsx` RequireRole | OK |
| 2 | Título EVENTOS | `admin-events-page.tsx`, `events-live-sidebar.tsx` | OK |
| 3 | Selo de camuflagem para o operador | `events-live-sidebar.tsx` RN-044 | OK |
| 4 | Portal SAMU no chat | `events-live-samu-column.tsx` | OK |
| 5 | Troca de nível só ADMIN_MASTER; N1 pede ciência; menu Configurações só no master | `coverage-capabilities.controller.ts`; `permissions.ts` canAccessGlobalConfig; `coverage-level-card.tsx` | OK |
| 6 | Carência na redução de nível | não encontrada no código consultado | não descrita |
| 7 | SMS Algar e Twilio | `config.tsx` teste de SMS | OK |
| 8 | Menus Estações, Releases, pendentes | `admin-layout.tsx` | OK |
| 9 | Releases para operador e master | `permissions.ts` canAccessAppReleasesAdmin | OK |
| 10 | Áudio 30/45 no painel | F1.S1.P18 | OK |
