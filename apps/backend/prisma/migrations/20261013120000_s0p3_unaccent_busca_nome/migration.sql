-- S0.P3 (SUG-034): busca por similaridade com as extensoes pg_trgm + unaccent.
-- Ate aqui f_unaccent_lower era um translate fixo (migration pf0_perfis_opcao_b);
-- passa a usar a extensao unaccent, cobrindo qualquer acento.

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Forma com regdictionary e IMMUTABLE (segura para indice). Funcao e dicionario
-- qualificados com o schema para nao depender de search_path.
CREATE OR REPLACE FUNCTION f_unaccent_lower(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS
$$ SELECT public.unaccent('public.unaccent'::regdictionary, lower($1)) $$;

-- O indice GIN de PF3.P1 depende da funcao: reconstruir com a nova normalizacao.
REINDEX INDEX "user_name_trgm_idx";
