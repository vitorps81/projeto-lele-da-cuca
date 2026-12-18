-- Executar em duas abas Query Tool independentes, no banco de testes.
-- NÃO executar o arquivo inteiro de uma vez. Selecionar cada bloco indicado.
-- A: execute este bloco e mantenha a transação aberta.
BEGIN;
DO $$ BEGIN
    IF current_database() <> 'lele_da_cuca_test_db' THEN
        RAISE EXCEPTION 'Execute exclusivamente no banco lele_da_cuca_test_db';
    END IF;
END $$;
SELECT id FROM horarios_entrega WHERE codigo='HOR-001' FOR UPDATE;
-- B: em outra aba, execute apenas o bloco abaixo (BEGIN até ROLLBACK).
BEGIN;
DO $$ BEGIN
    IF current_database() <> 'lele_da_cuca_test_db' THEN
        RAISE EXCEPTION 'Execute exclusivamente no banco lele_da_cuca_test_db';
    END IF;
END $$;
SET LOCAL lock_timeout = '2s';
DO $$ BEGIN
    BEGIN
        PERFORM id FROM horarios_entrega WHERE codigo='HOR-001' FOR UPDATE;
        RAISE EXCEPTION 'FALHA: bloqueio concorrente não detectado';
    EXCEPTION WHEN lock_not_available THEN
        RAISE NOTICE 'OK: bloqueio concorrente detectado';
    END;
END $$;
ROLLBACK;
-- A: execute somente a linha seguinte para liberar o bloqueio.
ROLLBACK;
-- B: execute o bloco seguinte para confirmar liberação.
BEGIN;
DO $$ BEGIN
    IF current_database() <> 'lele_da_cuca_test_db' THEN
        RAISE EXCEPTION 'Execute exclusivamente no banco lele_da_cuca_test_db';
    END IF;
END $$;
SELECT id FROM horarios_entrega WHERE codigo='HOR-001' FOR UPDATE NOWAIT;
ROLLBACK;
-- Este teste verifica o mecanismo de bloqueio, não a implementação Java da capacidade.
