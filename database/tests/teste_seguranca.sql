-- Lelé Conecta — seguranca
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
cli BIGINT;
BEGIN
INSERT INTO usuarios(id,nome,email,senha_hash) VALUES (1,'Teste','admin@example.invalid','hash-ficticio');
INSERT INTO clientes(nome,email,telefone) VALUES ('  João   Ávila  ',' TESTE@example.invalid ','(51) 99999-0000') RETURNING id INTO cli;
IF NOT (EXISTS(SELECT 1 FROM clientes WHERE id=cli AND nome_busca='joao avila' AND email='teste@example.invalid' AND telefone='51999990000')) THEN RAISE EXCEPTION 'FALHA: normalização'; END IF;
BEGIN
    INSERT INTO usuarios(id,nome,email,senha_hash) VALUES(2,'Teste','outro@example.invalid','hash');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_usuarios_id_unico' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    INSERT INTO clientes(nome,email) VALUES('Duplicado','TESTE@example.invalid');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23505' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'uq_clientes_email' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    INSERT INTO clientes(nome,senha_hash) VALUES('Teste','hash');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_clientes_contatos' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
INSERT INTO recuperacoes_senha(usuario_id,token_hash,canal_envio,expira_em) VALUES(1,'teste-token','EMAIL',now()+interval '10 minutes');
BEGIN
    INSERT INTO recuperacoes_senha(usuario_id,token_hash,canal_envio,expira_em) VALUES(1,'teste-token-2','EMAIL',now()+interval '10 minutes');
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23505' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'uq_recuperacoes_senha_ativa' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    UPDATE recuperacoes_senha SET tentativas=6 WHERE usuario_id=1;
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_recuperacoes_senha_tentativas' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
BEGIN
    INSERT INTO eventos_seguranca(usuario_id,cliente_id,tipo_evento,sucesso) VALUES(1,cli,'TESTE',false);
    RAISE EXCEPTION 'FALHA: operação inválida aceita';
EXCEPTION WHEN SQLSTATE '23514' THEN
    GET STACKED DIAGNOSTICS restricao = CONSTRAINT_NAME;
    IF restricao <> 'ck_eventos_seguranca_titular' THEN RAISE EXCEPTION 'Restrição inesperada: %', restricao; END IF;
END;
RAISE NOTICE 'OK: seguranca';
END $$;
ROLLBACK;
