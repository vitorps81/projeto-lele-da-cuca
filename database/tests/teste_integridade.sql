-- Lelé Conecta — integridade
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
cli BIGINT; cat BIGINT; prod BIGINT;
BEGIN
INSERT INTO clientes(nome,email,telefone) VALUES ('  João   Ávila  ',' TESTE@example.invalid ','(51) 99999-0000') RETURNING id INTO cli;
INSERT INTO categorias(nome) VALUES ('Categoria teste') RETURNING id INTO cat;
INSERT INTO produtos(categoria_id,codigo,nome,preco,periodo_venda) VALUES (cat,'TEST-PRD','Mármitá  Teste',25,'ALMOCO') RETURNING id INTO prod;
BEGIN
    INSERT INTO produtos(categoria_id,codigo,nome,preco,periodo_venda) VALUES (-1,'TEST-FK','Teste',1,'ALMOCO');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23503' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'fk_produtos_categoria' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    DELETE FROM categorias WHERE id=cat;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23001' OR SQLSTATE '23503' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'fk_produtos_categoria' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO enderecos(cliente_id,logradouro,numero,bairro,cidade,estado) VALUES(cli,'Rua teste','1','Bairro','Cidade','RS');
DELETE FROM clientes WHERE id=cli;
IF NOT (NOT EXISTS(SELECT 1 FROM enderecos WHERE cliente_id=cli)) THEN RAISE EXCEPTION 'FALHA: cascade endereço'; END IF;
IF NOT ((SELECT count(*) FROM information_schema.referential_constraints WHERE constraint_schema='public' AND update_rule='RESTRICT')=29) THEN RAISE EXCEPTION 'FALHA: update restrict'; END IF;
RAISE NOTICE 'OK: integridade';
END $$;
ROLLBACK;
