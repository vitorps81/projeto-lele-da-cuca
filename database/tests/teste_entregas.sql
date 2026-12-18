-- Lelé Conecta — entregas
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
ped BIGINT; faixa BIGINT; ent BIGINT;
BEGIN
INSERT INTO pedidos(codigo,canal_venda_id,nome_cliente,tipo_atendimento,periodo_atendimento,status,subtotal,valor_total) SELECT 'TEST-PED',id,'Cliente teste','RETIRADA','ALMOCO','PENDENTE',50,50 FROM canais_venda WHERE codigo='LOJ' RETURNING id INTO ped;
SELECT id INTO faixa FROM horarios_entrega WHERE codigo='HOR-001';
UPDATE pedidos SET tipo_atendimento='ENTREGA',horario_entrega_id=faixa,data_entrega=current_date+1 WHERE id=ped;
BEGIN
    INSERT INTO entregas(pedido_id,tipo_entrega,nome_destinatario) VALUES(ped,'PROPRIA','Teste');
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_entregas_endereco_propria' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO entregas(pedido_id,tipo_entrega,nome_destinatario,telefone_destinatario,logradouro,numero,bairro,cidade,estado,saiu_para_entrega_em) VALUES(ped,'PROPRIA','Teste','51999990000','Rua','1','Bairro','Cidade','RS',now()) RETURNING id INTO ent;
IF NOT (EXISTS(SELECT 1 FROM vw_ocupacao_faixas_entrega WHERE horario_entrega_id=faixa AND data_entrega=current_date+1 AND ocupadas=1)) THEN RAISE EXCEPTION 'FALHA: ocupação'; END IF;
BEGIN
    UPDATE entregas SET saiu_para_entrega_em=NULL WHERE id=ent;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE 'P0001' THEN
    NULL;
END;
UPDATE pedidos SET status='CANCELADO',cancelado_em=now(),motivo_cancelamento='Teste' WHERE id=ped;
IF NOT (EXISTS(SELECT 1 FROM vw_ocupacao_faixas_entrega WHERE horario_entrega_id=faixa AND data_entrega=current_date+1 AND ocupadas=1)) THEN RAISE EXCEPTION 'FALHA: reserva após saída'; END IF;
INSERT INTO taxas_entrega(distancia_minima_km,distancia_maxima_km,valor_taxa) VALUES(4,5,3),(5,6,5);
BEGIN
    INSERT INTO taxas_entrega(distancia_minima_km,distancia_maxima_km,valor_taxa) VALUES(4.5,5.5,4);
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23P01' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ex_taxas_entrega_faixa_ativa' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE horarios_entrega SET capacidade_maxima=0 WHERE id=faixa;
    RAISE EXCEPTION USING ERRCODE='P9999', MESSAGE='FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_horarios_entrega_capacidade' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
RAISE NOTICE 'OK: entregas';
END $$;
ROLLBACK;
