-- V014 - Views para consultas agregadas

-- Ocupação das faixas de entrega própria por data (AT-09).
-- Cancelamentos após a primeira saída continuam ocupando a reserva.
CREATE VIEW vw_ocupacao_faixas_entrega AS
SELECT
    p.horario_entrega_id,
    p.data_entrega,
    count(*) FILTER (WHERE p.status <> 'CANCELADO' OR e.saiu_para_entrega_em IS NOT NULL) AS ocupadas
FROM pedidos p
JOIN canais_venda c ON c.id = p.canal_venda_id
LEFT JOIN entregas e ON e.pedido_id = p.id
WHERE p.tipo_atendimento = 'ENTREGA' AND p.horario_entrega_id IS NOT NULL
  AND c.codigo IN ('LOJ', 'WEB')
GROUP BY p.horario_entrega_id, p.data_entrega;

-- Situação financeira derivada por pedido (AT-13).
CREATE VIEW vw_situacao_financeira_pedido AS
SELECT
    p.id AS pedido_id,
    p.codigo,
    p.status,
    p.valor_total,
    coalesce(pg.total_confirmado, 0) AS total_pago,
    coalesce(es.total_estornado, 0) AS total_estornado,
    coalesce(pg.total_pendente, 0) AS total_pendente,
    coalesce(pg.total_confirmado, 0) - coalesce(es.total_estornado, 0) AS saldo_recebido,
    CASE
        WHEN coalesce(pg.total_confirmado, 0) - coalesce(es.total_estornado, 0) > CASE WHEN p.status = 'CANCELADO' THEN 0 ELSE p.valor_total END
            THEN 'REEMBOLSO_PENDENTE'
        WHEN p.status = 'CANCELADO' AND coalesce(pg.total_confirmado, 0) = 0 THEN 'CANCELADO_SEM_PAGAMENTO'
        WHEN p.status = 'CANCELADO' THEN 'ESTORNADO'
        WHEN coalesce(pg.total_confirmado, 0) - coalesce(es.total_estornado, 0) >= p.valor_total THEN 'PAGO'
        WHEN coalesce(pg.total_confirmado, 0) - coalesce(es.total_estornado, 0) > 0 THEN 'PARCIALMENTE_PAGO'
        ELSE 'PENDENTE'
    END AS situacao
FROM pedidos p
LEFT JOIN (
    SELECT pedido_id,
           sum(valor) FILTER (WHERE status IN ('PAGO', 'PARCIALMENTE_ESTORNADO', 'ESTORNADO')) AS total_confirmado,
           sum(valor) FILTER (WHERE status = 'PENDENTE') AS total_pendente
    FROM pagamentos
    GROUP BY pedido_id
) pg ON pg.pedido_id = p.id
LEFT JOIN (
    SELECT pa.pedido_id, sum(e.valor) AS total_estornado
    FROM estornos_pagamento e
    JOIN pagamentos pa ON pa.id = e.pagamento_id
    WHERE e.status = 'CONFIRMADO'
    GROUP BY pa.pedido_id
) es ON es.pedido_id = p.id;

-- Vendas diárias por canal (vendas, não recebimentos nem lucro).
CREATE VIEW vw_vendas_diarias_canal AS
SELECT
    (p.criado_em AT TIME ZONE 'America/Sao_Paulo')::date AS data,
    c.codigo AS canal,
    count(*) FILTER (WHERE p.status <> 'CANCELADO') AS pedidos_validos,
    count(*) FILTER (WHERE p.status = 'CANCELADO') AS pedidos_cancelados,
    coalesce(sum(p.valor_total) FILTER (WHERE p.status <> 'CANCELADO'), 0) AS valor_vendas
FROM pedidos p
JOIN canais_venda c ON c.id = p.canal_venda_id
GROUP BY 1, 2;

-- Resumo do caixa (saldo esperado em tempo real).
CREATE VIEW vw_resumo_caixa AS
SELECT
    cx.id AS caixa_id,
    cx.data_referencia,
    cx.periodo,
    cx.status,
    cx.saldo_inicial,
    coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao = 'RECEBIMENTO'), 0) AS recebimentos,
    coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao = 'SUPRIMENTO'), 0) AS suprimentos,
    coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao = 'SANGRIA'), 0) AS sangrias,
    coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao = 'ESTORNO'), 0) AS estornos,
    cx.saldo_inicial
      + coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao IN ('RECEBIMENTO', 'SUPRIMENTO')), 0)
      - coalesce(sum(m.valor) FILTER (WHERE m.tipo_movimentacao IN ('SANGRIA', 'ESTORNO')), 0) AS saldo_calculado
FROM caixas cx
LEFT JOIN movimentacoes_caixa m ON m.caixa_id = cx.id
GROUP BY cx.id;
