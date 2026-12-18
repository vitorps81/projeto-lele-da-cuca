-- Lelé Conecta — pedidos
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
cat BIGINT; prod BIGINT; ped BIGINT; item BIGINT;
BEGIN
INSERT INTO categorias(nome) VALUES ('Categoria teste') RETURNING id INTO cat;
INSERT INTO produtos(categoria_id,codigo,nome,preco,periodo_venda) VALUES (cat,'TEST-PRD','Mármitá  Teste',25,'ALMOCO') RETURNING id INTO prod;
INSERT INTO pedidos(codigo,canal_venda_id,nome_cliente,tipo_atendimento,periodo_atendimento,status,subtotal,valor_total) SELECT 'TEST-PED',id,'Cliente teste','RETIRADA','ALMOCO','PENDENTE',50,50 FROM canais_venda WHERE codigo='LOJ' RETURNING id INTO ped;
INSERT INTO itens_pedido(pedido_id,produto_id,nome_produto,quantidade,preco_unitario,valor_total) VALUES(ped,prod,'Teste',2,25,50) RETURNING id INTO item;
BEGIN
    UPDATE itens_pedido SET quantidade=0,valor_total=0 WHERE id=item;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_itens_pedido_quantidade' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE itens_pedido SET valor_total=49 WHERE id=item;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_itens_pedido_total' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE pedidos SET valor_total=49 WHERE id=ped;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_pedidos_total' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE pedidos SET status='CANCELADO' WHERE id=ped;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_pedidos_cancelamento' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE pedidos SET chave_idempotencia=gen_random_uuid() WHERE id=ped;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_pedidos_requisicao_hash' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO historico_status_pedido(pedido_id,status_novo,origem_alteracao) VALUES(ped,'PENDENTE','SISTEMA');
BEGIN
    DELETE FROM historico_status_pedido WHERE pedido_id=ped;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE 'P0001' THEN
    NULL;
END;
BEGIN
    DELETE FROM pedidos WHERE id=ped;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE 'P0001' THEN
    NULL;
END;
UPDATE pedidos SET status='CANCELADO',cancelado_em=now(),motivo_cancelamento='Teste' WHERE id=ped;
RAISE NOTICE 'OK: pedidos';
END $$;
ROLLBACK;
