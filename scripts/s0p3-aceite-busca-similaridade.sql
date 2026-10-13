-- S0.P3 (SUG-034) — Aceite da busca por similaridade, no servidor (VM067), base de teste Bot_Pan.
-- Pré-condição: migration 20261013120000_s0p3_unaccent_busca_nome aplicada e seed rodado
-- (SEED_TEST_PROFILES=true), que inclui "José da Silva" e "José Silva Neto".
-- Uso:   psql "$DATABASE_URL" -f scripts/s0p3-aceite-busca-similaridade.sql
--   ou:  docker compose exec -T db psql -U <user> -d <db> -f /caminho/s0p3-aceite-busca-similaridade.sql

\echo '1) Extensoes instaladas — esperado: pg_trgm e unaccent'
SELECT extname FROM pg_extension WHERE extname IN ('pg_trgm', 'unaccent') ORDER BY 1;

\echo '2) Indice GIN — esperado: user_name_trgm_idx'
SELECT indexname, indexdef IS NOT NULL AS definido
FROM pg_indexes WHERE indexname = 'user_name_trgm_idx';

\echo '3) Normalizacao (acento + caixa) — esperado: jose da silva'
SELECT f_unaccent_lower('José da Silva') AS normalizado;

\echo '4) "jose silva" encontra "Jose da Silva" (limiar padrao 0.4) — esperado: as duas linhas, score decrescente'
SELECT name, ROUND(similarity(f_unaccent_lower(name), 'jose silva')::numeric, 3) AS score
FROM "User"
WHERE account_status = 'ACTIVE'
  AND similarity(f_unaccent_lower(name), 'jose silva') >= 0.4
ORDER BY similarity(f_unaccent_lower(name), 'jose silva') DESC, name;

\echo '5) Consulta identica a do ContactsService.search (titular.panico buscando "jose silva")'
WITH owner AS (SELECT id FROM "User" WHERE email = 'titular.panico@bot-pan.teste')
SELECT u.name, ROUND(similarity(f_unaccent_lower(u.name), f_unaccent_lower('jose silva'))::numeric, 3) AS score
FROM "User" u, owner o
WHERE u.account_status = 'ACTIVE' AND u.id <> o.id
  AND NOT EXISTS (
    SELECT 1 FROM "EmergencyContact" ec
    WHERE ec.user_id = o.id AND ec.contact_user_id = u.id AND ec.status IN ('PENDENTE', 'ATIVO'))
  AND similarity(f_unaccent_lower(u.name), f_unaccent_lower('jose silva')) >= 0.4
ORDER BY score DESC, u.name
LIMIT 5;
-- esperado: "José da Silva" presente no ranking (e "José Silva Neto"), scores em ordem decrescente.

\echo '6) Controle negativo — esperado: 0 linhas'
SELECT name FROM "User"
WHERE similarity(f_unaccent_lower(name), 'xpto inexistente') >= 0.4;
