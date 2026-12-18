-- V011 - Restrições complementares (exclusões e regras entre colunas)

-- AT-04: não pode haver duas promoções ativas do mesmo tipo com períodos sobrepostos.
ALTER TABLE promocoes
    ADD CONSTRAINT ex_promocoes_periodo_ativo
    EXCLUDE USING gist (
        tipo_promocao WITH =,
        daterange(data_inicio, data_fim, '[]') WITH &&
    ) WHERE (ativo);

-- AT-11: faixas de taxa de entrega ativas não podem se sobrepor.
ALTER TABLE taxas_entrega
    ADD CONSTRAINT ex_taxas_entrega_faixa_ativa
    EXCLUDE USING gist (
        numrange(distancia_minima_km, distancia_maxima_km, '(]') WITH &&
    ) WHERE (ativo);

-- AT-19: horários efetivos do mesmo dia não podem se sobrepor (ALMOCO x JANTAR).
ALTER TABLE horarios_funcionamento
    ADD CONSTRAINT ex_horarios_funcionamento_sobreposicao
    EXCLUDE USING gist (
        dia_semana WITH =,
        tsrange(DATE '2000-01-01' + hora_abertura, DATE '2000-01-01' + hora_fechamento, '[)') WITH &&
    ) WHERE (ativo);

-- AT-15: apenas um caixa aberto por vez.
CREATE UNIQUE INDEX uq_caixas_um_aberto ON caixas ((status)) WHERE status = 'ABERTO';

-- Movimentação vinculada a pagamento/estorno é única (evita lançar duas vezes no caixa).
CREATE UNIQUE INDEX uq_movimentacoes_caixa_pagamento ON movimentacoes_caixa (pagamento_id)
    WHERE pagamento_id IS NOT NULL;
CREATE UNIQUE INDEX uq_movimentacoes_caixa_estorno ON movimentacoes_caixa (estorno_pagamento_id)
    WHERE estorno_pagamento_id IS NOT NULL;

-- Referência externa de pagamento única por provedor quando informada.
CREATE UNIQUE INDEX uq_pagamentos_referencia_externa ON pagamentos (provedor_pagamento, referencia_externa)
    WHERE referencia_externa IS NOT NULL;

-- Repasse com referência externa única por canal quando informada.
CREATE UNIQUE INDEX uq_repasses_referencia_externa ON repasses_plataformas (canal_venda_id, referencia_externa)
    WHERE referencia_externa IS NOT NULL;

-- Pedido de entrega própria exige faixa e data; demais modalidades não ocupam faixa.
ALTER TABLE pedidos
    ADD CONSTRAINT ck_pedidos_entrega_faixa CHECK (
        (tipo_atendimento = 'ENTREGA' AND horario_entrega_id IS NOT NULL AND data_entrega IS NOT NULL)
        OR (tipo_atendimento <> 'ENTREGA' AND horario_entrega_id IS NULL)
        OR (tipo_atendimento = 'ENTREGA' AND horario_entrega_id IS NULL AND codigo_externo IS NOT NULL));

ALTER TABLE pedidos
    ADD CONSTRAINT ck_pedidos_cancelamento CHECK (
        (status = 'CANCELADO' AND cancelado_em IS NOT NULL AND motivo_cancelamento IS NOT NULL AND btrim(motivo_cancelamento) <> '')
        OR (status <> 'CANCELADO' AND cancelado_em IS NULL));

-- Apenas um endereço principal ativo por cliente.
CREATE UNIQUE INDEX uq_enderecos_principal ON enderecos (cliente_id) WHERE principal AND ativo;

-- Apenas um código ativo (não usado e não revogado) por conta/cliente.
CREATE UNIQUE INDEX uq_recuperacoes_senha_ativa ON recuperacoes_senha (usuario_id)
    WHERE utilizado_em IS NULL AND revogado_em IS NULL;
CREATE UNIQUE INDEX uq_recuperacoes_senha_clientes_ativa ON recuperacoes_senha_clientes (cliente_id)
    WHERE utilizado_em IS NULL AND revogado_em IS NULL;
CREATE UNIQUE INDEX uq_verificacoes_email_clientes_ativa ON verificacoes_email_clientes (cliente_id)
    WHERE utilizado_em IS NULL AND revogado_em IS NULL;

ALTER TABLE horarios_funcionamento ADD CONSTRAINT ex_horarios_web_sobreposicao EXCLUDE USING gist (dia_semana WITH =, tsrange(DATE '2000-01-01' + inicio_pedidos_web, DATE '2000-01-01' + fim_pedidos_web, '[)') WITH &&) WHERE (ativo AND inicio_pedidos_web IS NOT NULL);
ALTER TABLE excecoes_funcionamento ADD CONSTRAINT ex_excecoes_horas_sobreposicao EXCLUDE USING gist (data WITH =, tsrange(data + hora_abertura, data + hora_fechamento, '[)') WITH &&) WHERE (ativo AND NOT fechado);
ALTER TABLE excecoes_funcionamento ADD CONSTRAINT ex_excecoes_web_sobreposicao EXCLUDE USING gist (data WITH =, tsrange(data + inicio_pedidos_web, data + fim_pedidos_web, '[)') WITH &&) WHERE (ativo AND NOT fechado AND inicio_pedidos_web IS NOT NULL);
