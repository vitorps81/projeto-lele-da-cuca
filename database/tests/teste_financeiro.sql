-- Lelé Conecta — financeiro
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
ped BIGINT; pag BIGINT; cx BIGINT; est BIGINT;
BEGIN
INSERT INTO usuarios(id,nome,email,senha_hash) VALUES (1,'Teste','admin@example.invalid','hash-ficticio');
INSERT INTO pedidos(codigo,canal_venda_id,nome_cliente,tipo_atendimento,periodo_atendimento,status,subtotal,valor_total) SELECT 'TEST-PED',id,'Cliente teste','RETIRADA','ALMOCO','PENDENTE',50,50 FROM canais_venda WHERE codigo='LOJ' RETURNING id INTO ped;
INSERT INTO pagamentos(pedido_id,forma_pagamento_id,valor,status,modalidade_pagamento,chave_idempotencia,requisicao_hash,pago_em) SELECT ped,id,50,'PAGO','NO_ATENDIMENTO',gen_random_uuid(),repeat('a',64),now() FROM formas_pagamento WHERE codigo='DINHEIRO' RETURNING id INTO pag;
IF NOT (EXISTS(SELECT 1 FROM vw_situacao_financeira_pedido WHERE pedido_id=ped AND situacao='PAGO')) THEN RAISE EXCEPTION 'FALHA: pagamento'; END IF;
BEGIN
    UPDATE pagamentos SET valor=-1 WHERE id=pag;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_pagamentos_valor' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE pagamentos SET troco_para=60,valor_troco=5 WHERE id=pag;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_pagamentos_valor_troco' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO caixas(usuario_id,data_referencia,periodo,saldo_inicial,status) VALUES(1,current_date,'ALMOCO',100,'ABERTO') RETURNING id INTO cx;
BEGIN
    INSERT INTO caixas(usuario_id,data_referencia,periodo,saldo_inicial,status) VALUES(1,current_date,'JANTAR',0,'ABERTO');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23505' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'uq_caixas_um_aberto' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO movimentacoes_caixa(caixa_id,pagamento_id,tipo_movimentacao,valor) VALUES(cx,pag,'RECEBIMENTO',50);
BEGIN
    INSERT INTO movimentacoes_caixa(caixa_id,pagamento_id,tipo_movimentacao,valor) VALUES(cx,pag,'RECEBIMENTO',50);
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23505' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'uq_movimentacoes_caixa_pagamento' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
IF NOT (EXISTS(SELECT 1 FROM vw_resumo_caixa WHERE caixa_id=cx AND saldo_calculado=150)) THEN RAISE EXCEPTION 'FALHA: saldo caixa'; END IF;
INSERT INTO estornos_pagamento(pagamento_id,valor,motivo,status,chave_idempotencia,requisicao_hash,confirmado_em) VALUES(pag,10,'Teste','CONFIRMADO',gen_random_uuid(),repeat('b',64),now()) RETURNING id INTO est;
UPDATE pagamentos SET status='PARCIALMENTE_ESTORNADO' WHERE id=pag;
INSERT INTO movimentacoes_caixa(caixa_id,estorno_pagamento_id,tipo_movimentacao,valor) VALUES(cx,est,'ESTORNO',10);
IF NOT (EXISTS(SELECT 1 FROM vw_situacao_financeira_pedido WHERE pedido_id=ped AND saldo_recebido=40 AND situacao='PARCIALMENTE_PAGO')) THEN RAISE EXCEPTION 'FALHA: estorno parcial'; END IF;
IF NOT (EXISTS(SELECT 1 FROM vw_resumo_caixa WHERE caixa_id=cx AND saldo_calculado=140)) THEN RAISE EXCEPTION 'FALHA: saldo após estorno'; END IF;
RAISE NOTICE 'OK: financeiro';
END $$;
ROLLBACK;
