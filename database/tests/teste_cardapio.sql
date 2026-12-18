-- Lelé Conecta — cardapio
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
cat BIGINT; prod BIGINT;
BEGIN
INSERT INTO categorias(nome) VALUES ('Categoria teste') RETURNING id INTO cat;
INSERT INTO produtos(categoria_id,codigo,nome,preco,periodo_venda) VALUES (cat,'TEST-PRD','Mármitá  Teste',25,'ALMOCO') RETURNING id INTO prod;
IF NOT (EXISTS(SELECT 1 FROM produtos WHERE id=prod AND nome_busca='marmita teste')) THEN RAISE EXCEPTION 'FALHA: nome busca'; END IF;
BEGIN
    UPDATE produtos SET preco=-1 WHERE id=prod;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_produtos_preco' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE produtos SET ativo=false WHERE id=prod;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_produtos_ativo_disponivel' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
UPDATE produtos SET ativo=false,disponivel=false WHERE id=prod;
UPDATE promocoes SET ativo=true WHERE tipo_promocao='MARMITA_QUANTIDADE';
BEGIN
    INSERT INTO promocoes(nome,tipo_promocao,quantidade_minima,preco_promocional,ativo) VALUES('Teste','MARMITA_QUANTIDADE',2,19,true);
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23P01' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ex_promocoes_periodo_ativo' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE promocoes SET quantidade_minima=1;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_promocoes_quantidade' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
RAISE NOTICE 'OK: cardapio';
END $$;
ROLLBACK;
