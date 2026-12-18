-- V010 - Sequências comerciais independentes por canal (LOJ, WEB, IFO, 99F)

CREATE SEQUENCE seq_pedido_loj START WITH 1 INCREMENT BY 1 NO CYCLE;
CREATE SEQUENCE seq_pedido_web START WITH 1 INCREMENT BY 1 NO CYCLE;
CREATE SEQUENCE seq_pedido_ifo START WITH 1 INCREMENT BY 1 NO CYCLE;
CREATE SEQUENCE seq_pedido_99f START WITH 1 INCREMENT BY 1 NO CYCLE;
CREATE SEQUENCE seq_produto_codigo START WITH 1 INCREMENT BY 1 NO CYCLE;

-- Gera o próximo código comercial do pedido. Ex.: LOJ-000001, WEB-000042.
CREATE OR REPLACE FUNCTION fn_proximo_codigo_pedido(p_canal VARCHAR)
RETURNS VARCHAR
LANGUAGE plpgsql
AS $$
DECLARE
    v_numero BIGINT;
BEGIN
    CASE upper(p_canal)
        WHEN 'LOJ' THEN v_numero := nextval('seq_pedido_loj');
        WHEN 'WEB' THEN v_numero := nextval('seq_pedido_web');
        WHEN 'IFO' THEN v_numero := nextval('seq_pedido_ifo');
        WHEN '99F' THEN v_numero := nextval('seq_pedido_99f');
        ELSE RAISE EXCEPTION 'Canal de venda sem sequência comercial: %', p_canal;
    END CASE;
    RETURN upper(p_canal) || '-' || lpad(v_numero::TEXT, 6, '0');
END;
$$;

-- Gera o próximo código de produto. Ex.: PRD-0001.
CREATE OR REPLACE FUNCTION fn_proximo_codigo_produto()
RETURNS VARCHAR
LANGUAGE sql
AS $$
    SELECT 'PRD-' || lpad(nextval('seq_produto_codigo')::TEXT, 4, '0')
$$;
