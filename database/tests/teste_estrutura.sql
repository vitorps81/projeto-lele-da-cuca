-- Lelé Conecta — estrutura
-- Executar o arquivo inteiro; dados de teste revertidos. Sequências não são revertidas.
BEGIN;
DO $$ BEGIN
    IF current_database() <> 'lele_da_cuca_test_db' THEN
        RAISE EXCEPTION 'Execute exclusivamente no banco lele_da_cuca_test_db';
    END IF;
END $$;
DO $$
DECLARE
    restricao TEXT;

BEGIN
IF NOT ((SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' AND table_name<>'flyway_schema_history')=28) THEN RAISE EXCEPTION 'FALHA: 28 tabelas'; END IF;
IF NOT ((SELECT count(*) FROM information_schema.columns c JOIN information_schema.tables t USING(table_schema,table_name) WHERE c.table_schema='public' AND t.table_type='BASE TABLE' AND c.table_name<>'flyway_schema_history')=340) THEN RAISE EXCEPTION 'FALHA: 340 atributos'; END IF;
IF NOT ((SELECT count(*) FROM information_schema.table_constraints WHERE table_schema='public' AND constraint_type='FOREIGN KEY')=29) THEN RAISE EXCEPTION 'FALHA: 29 FKs'; END IF;
IF NOT ((SELECT count(*) FROM flyway_schema_history WHERE success)=15 AND NOT EXISTS(SELECT 1 FROM flyway_schema_history WHERE NOT success)) THEN RAISE EXCEPTION 'FALHA: 15 migrações'; END IF;
IF NOT ((SELECT count(*) FROM pg_extension WHERE extname IN ('unaccent','pg_trgm','btree_gist'))=3) THEN RAISE EXCEPTION 'FALHA: extensões'; END IF;
IF NOT ((SELECT count(*) FROM pg_sequences WHERE schemaname='public' AND sequencename IN ('seq_pedido_loj','seq_pedido_web','seq_pedido_ifo','seq_pedido_99f','seq_produto_codigo'))=5) THEN RAISE EXCEPTION 'FALHA: sequências'; END IF;
IF NOT ((SELECT count(*) FROM information_schema.views WHERE table_schema='public')=4) THEN RAISE EXCEPTION 'FALHA: views'; END IF;
IF NOT ((SELECT count(*) FROM canais_venda)=4 AND (SELECT count(*) FROM horarios_entrega)=10 AND (SELECT count(*) FROM formas_pagamento)=9 AND (SELECT count(*) FROM horarios_funcionamento)=8) THEN RAISE EXCEPTION 'FALHA: dados iniciais'; END IF;
IF NOT ((SELECT count(*) FROM configuracoes_loja WHERE id=1 AND distancia_entrega_gratis_km=4 AND distancia_maxima_entrega_km=7.5)=1) THEN RAISE EXCEPTION 'FALHA: configuração'; END IF;
IF NOT ((SELECT count(*) FROM promocoes WHERE quantidade_minima=2 AND preco_promocional=19 AND NOT ativo)=1) THEN RAISE EXCEPTION 'FALHA: promoção inicial'; END IF;
RAISE NOTICE 'OK: estrutura';
END $$;
ROLLBACK;
