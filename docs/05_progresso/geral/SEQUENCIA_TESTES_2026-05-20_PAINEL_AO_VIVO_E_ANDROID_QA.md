# Sequencia de Testes 2026-05-20 - Painel ao Vivo e Android QA

## Objetivo
Validar de forma rapida e confiavel as alteracoes realizadas em 2026-05-20, priorizando primeiro os pontos com maior risco de regressao operacional:

- Web admin: mapa ao vivo, sidebar recolhivel, rotas e lazy loading.
- Backend: bootstrap com import dinamico de Swagger.
- Mobile Android: consolidacao de configuracao QA no branch principal e resolucao de modulos no monorepo.

## Escopo Coberto (commits do dia)
- `2a8f310` - refactor multimodulo com code splitting/lazy loading.
- `93da38f` - refinamentos de mapa ao vivo e sidebar recolhivel no web.
- `ef26636` - consolidacao de ajustes Android QA no mobile.

## Pre-requisitos Minimos
1. Instalar dependencias do monorepo: `npm install`
2. Configurar mapa no web:
   - `cp apps/web/.env.example apps/web/.env.local`
   - preencher `VITE_GOOGLE_MAPS_API_KEY` em `apps/web/.env.local`
3. Garantir backend disponivel localmente em `http://localhost:3001`.
4. Para Android local, garantir Java 17 e SDK Android configurados.

## Sequencia Otimizada (Passo a Passo)

### Fase 1 - Gate rapido (5-10 min)
1. Build backend:
   - `npm run build --workspace=@bot-pan/backend`
   - Esperado: build sem erro de TypeScript.
2. Build web:
   - `npm run build --workspace=@bot-pan/web`
   - Esperado: bundle sem erro de import lazy/rotas.
3. Validar bundling mobile (sem rodar app):
   - `npm run lint --workspace=@bot-pan/mobile` (se disponivel)
   - `npm run typecheck --workspace=@bot-pan/mobile` (se disponivel)
   - Esperado: sem regressao de configuracao base.

### Fase 2 - Smoke funcional web (15-20 min)
1. Subir backend e web em paralelo.
2. Abrir `/admin` com perfil ADMIN.
3. Confirmar rota principal:
   - `/admin` abre `Eventos ao Vivo`.
   - `/admin/dashboard` abre dashboard legado.
   - `/admin/eventos` redireciona para `/admin`.
   - `/admin/eventos-legado` abre tabela legado.
4. Confirmar lazy loading:
   - Recarregar pagina em cada rota admin principal.
   - Esperado: fallback "Carregando pagina..." breve e sem tela em branco.

### Fase 3 - Validacao detalhada do painel ao vivo (20-30 min)
1. Sem API key:
   - Remover temporariamente `VITE_GOOGLE_MAPS_API_KEY`.
   - Esperado: fallback "Mapa indisponivel" sem quebrar sidebar/lista.
2. Com API key valida:
   - Restaurar chave e reiniciar web.
   - Esperado: mapa carrega e exibe marcadores.
3. Sidebar recolhivel:
   - Recolher/expandir painel.
   - Esperado: modo recolhido mostra contadores de aberto/PANIC/HEALTH.
4. Filtros:
   - Testar `Todos`, `Panico`, `Saude` e checkbox `So sem resposta`.
   - Esperado: lista e mapa sincronizados com filtro.
5. Interacao mapa x lista:
   - Hover/click no item da lista destaca marcador.
   - Click/hover no marcador destaca item da lista.
6. Reconhecimento:
   - Acionar `Reconhecer selecionado`.
   - Esperado: `OPEN -> ACKNOWLEDGED` na UI e chamada `POST /panic-events/:id/read`.
7. Alarme:
   - Com evento novo PANIC/HEALTH, validar banner visual.
   - Alternar botoes de som/visual e confirmar comportamento.
8. Resiliencia de stream:
   - Simular indisponibilidade temporaria de SSE.
   - Esperado: estado "Reconectando" e fallback para polling apos tentativas.

### Fase 4 - Smoke backend (10 min)
1. `ENABLE_SWAGGER=true`:
   - iniciar backend e abrir `/docs`.
   - Esperado: Swagger ativo.
2. `ENABLE_SWAGGER=false`:
   - reiniciar backend com variavel desabilitada.
   - Esperado: app sobe normalmente e `/docs` nao exposto.
3. Conferir CORS basico com frontend local (`localhost:5173`).

### Fase 5 - Android QA principal (20-40 min)
1. Limpeza e assemble debug:
   - `cd apps/mobile/android`
   - `./gradlew clean`
   - `./gradlew :app:assembleDebug`
   - Esperado: build debug sem falha de plugin/autolinking.
2. Validar strings e identidade:
   - Confirmar nome de app `VitaGuard` no artefato e recursos.
3. Validar inicializacao app:
   - Instalar APK debug em device/emulador.
   - Esperado: app abre sem crash na MainActivity/MainApplication.
4. Validar resolucao React no monorepo:
   - iniciar Metro em `apps/mobile`.
   - Esperado: sem conflito de versao de `react`/`react-dom`.

## Ordem de Execucao Recomendada
1. Fase 1 (gate rapido)
2. Fase 2 e 3 (web, maior impacto funcional do dia)
3. Fase 4 (backend smoke)
4. Fase 5 (Android QA)

## Criterio de Pronto (Done)
- Sem erro de build em backend e web.
- Rotas admin funcionando conforme nova arquitetura.
- Painel ao vivo estavel com mapa, sidebar e reconhecer.
- Backend sobe com e sem Swagger.
- Android debug compila e inicializa sem crash.

## Registro de Evidencias (recomendado)
- Capturas de tela:
  - `/admin` com mapa e sidebar expandida
  - sidebar recolhida
  - fallback sem API key
- Logs:
  - build backend/web
  - `assembleDebug` Android
- Registro final em sessao/checklist apos execucao.