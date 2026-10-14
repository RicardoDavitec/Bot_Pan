# TENTATIVA 2026-05-20 - Web admin com layout antigo apos build OK

## Tentativa executada
- Build backend executado pelo operador e concluido com sucesso.
- Build web executado pelo operador e concluido com sucesso.
- Verificacao tecnica do codigo e artefato local:
  - `apps/web/src/main.tsx` com rota index de `/admin` para `EventsMapPage`.
  - `apps/web/dist` contendo chunk `events-map-page-*.js` com componentes de mapa e sidebar recolhivel.

## Falha ou resultado observado
1. Mesmo com build concluido, a interface visualizada pelo operador permaneceu no formato antigo.
2. O problema nao foi reproduzido no artefato gerado (dist), indicando divergencia entre build e runtime servido.

## Mudanca aplicada
- Nao houve mudanca de codigo funcional no frontend nesta tentativa.
- Foi isolada a causa provavel como runtime apontando para versao antiga (URL/rota/servico/cache):
  - acesso em rota legada (`/admin/eventos-legado`) ou bookmark antigo;
  - container/servico frontend desatualizado;
  - browser com cache forte do bundle antigo.

## Impacto pratico no plano
- Alteracoes de hoje no web estao presentes no codigo-fonte e no build local.
- O bloqueio atual e de publicacao/execucao da versao correta, nao de implementacao.

## Diagnostico complementar (2026-05-20 09:30)
1. O painel agora abre na rota correta `/admin`, confirmando sucesso da rota.
2. Componentes nao renderizam: mapa e botao de recolher sidebar ausentes.
3. Causa raiz identificada: `EventsLiveMap` recebe `apiKey={undefined}` porque `VITE_GOOGLE_MAPS_API_KEY` nao e injetada no build Docker.
4. Vite exige variaveis de ambiente em **tempo de build** (compile-time), nao em runtime.
5. Dockerfile antigo nao repassava essa variavel.

## Mudanca adicional aplicada (2026-05-20)
1. Atualizado `Dockerfile.frontend`:
   - Adicionar `ARG VITE_GOOGLE_MAPS_API_KEY=""` 
   - Passar variavel ao npm run build: `VITE_GOOGLE_MAPS_API_KEY="${VITE_GOOGLE_MAPS_API_KEY}"`
2. Atualizado `docker-compose.yml`:
   - Adicionar `args: VITE_GOOGLE_MAPS_API_KEY: ${VITE_GOOGLE_MAPS_API_KEY:-}`
   - Permite passar variavel de env do host/servidor para build do container.

## Proximo item do plano/checklist
1. **Fornecer API key do Google Maps:**
   - Gerar em https://console.cloud.google.com -> APIs -> Google Maps API
   - Copiar a chave gerada
   - **No servidor ou host local**, adicionar a variavel no arquivo `.env` da raiz do repositório:
     - `VITE_GOOGLE_MAPS_API_KEY="sua-chave-aqui"`
2. Fazer rebuild/restart do frontend:
   - `docker compose build --no-cache frontend && docker compose up -d frontend`
3. Aguardar nginx iniciar e testar `http://localhost:3691/admin` (ou seu dominio).
4. Confirmar na tela os sinais:
   - [ ] Area da direita com mapa renderizado
   - [ ] Botao toggle (◀/▶) para recolher/expandir sidebar a esquerda
   - [ ] Filtros `Todos`, `Panico`, `Saude` disponiveis
   - [ ] Checkbox `So sem resposta` presente

## Ajuste operacional aplicado depois da tentativa
- O build do frontend ja le a chave do Google Maps diretamente do `.env` da raiz via `docker compose`.
- Nao e mais necessario usar `export VITE_GOOGLE_MAPS_API_KEY=...` antes do build.