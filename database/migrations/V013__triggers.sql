-- V013 - Triggers de atualização e normalização

-- atualizado_em automático
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'usuarios', 'clientes', 'enderecos', 'categorias', 'produtos', 'promocoes',
        'canais_venda', 'configuracoes_loja', 'horarios_funcionamento', 'excecoes_funcionamento',
        'horarios_entrega', 'taxas_entrega', 'excecoes_horarios_entrega', 'pedidos', 'entregas',
        'formas_pagamento', 'pagamentos', 'estornos_pagamento', 'repasses_plataformas'
    ]
    LOOP
        EXECUTE format(
            'CREATE TRIGGER trg_%1$s_atualizado_em BEFORE UPDATE ON %1$I
             FOR EACH ROW EXECUTE FUNCTION fn_atualizar_atualizado_em()', t);
    END LOOP;
END;
$$;

-- nome_busca normalizado
CREATE TRIGGER trg_clientes_nome_busca
    BEFORE INSERT OR UPDATE OF nome ON clientes
    FOR EACH ROW EXECUTE FUNCTION fn_preencher_nome_busca();

CREATE TRIGGER trg_produtos_nome_busca
    BEFORE INSERT OR UPDATE OF nome ON produtos
    FOR EACH ROW EXECUTE FUNCTION fn_preencher_nome_busca();

-- e-mail e telefone normalizados
CREATE TRIGGER trg_usuarios_contato
    BEFORE INSERT OR UPDATE OF email, telefone ON usuarios
    FOR EACH ROW EXECUTE FUNCTION fn_normalizar_contato();

CREATE TRIGGER trg_clientes_contato
    BEFORE INSERT OR UPDATE OF email, telefone ON clientes
    FOR EACH ROW EXECUTE FUNCTION fn_normalizar_contato();

-- Históricos e eventos de segurança são somente inserção (preservação histórica).
CREATE FUNCTION fn_bloquear_alteracao_historico()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Registros de % não podem ser alterados ou excluídos.', TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER trg_historico_status_imutavel
    BEFORE UPDATE OR DELETE ON historico_status_pedido
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_historico();

CREATE TRIGGER trg_historico_alteracoes_imutavel
    BEFORE UPDATE OR DELETE ON historico_alteracoes_pedido
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_historico();

CREATE TRIGGER trg_movimentacoes_caixa_imutavel
    BEFORE UPDATE OR DELETE ON movimentacoes_caixa
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_alteracao_historico();

-- Pedidos não são excluídos (cancelamento motivado).
CREATE FUNCTION fn_bloquear_exclusao_pedido()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Pedidos não podem ser excluídos; utilize o cancelamento motivado.';
END;
$$;

CREATE TRIGGER trg_pedidos_sem_exclusao
    BEFORE DELETE ON pedidos
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_exclusao_pedido();

-- Preserva a primeira saída, inclusive em novas tentativas.
CREATE FUNCTION fn_preservar_primeira_saida() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.saiu_para_entrega_em IS NOT NULL AND NEW.saiu_para_entrega_em IS DISTINCT FROM OLD.saiu_para_entrega_em THEN
        RAISE EXCEPTION 'A primeira saída para entrega deve ser preservada.';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_entregas_primeira_saida BEFORE UPDATE ON entregas FOR EACH ROW EXECUTE FUNCTION fn_preservar_primeira_saida();
