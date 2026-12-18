-- V009 - Pagamentos e financeiro (TB-19 a TB-24)

CREATE TABLE formas_pagamento (
    id             BIGINT       GENERATED ALWAYS AS IDENTITY,
    codigo         VARCHAR(30)  NOT NULL,
    nome           VARCHAR(100) NOT NULL,
    descricao      VARCHAR(255),
    permite_troco  BOOLEAN      NOT NULL DEFAULT FALSE,
    ordem_exibicao INTEGER      NOT NULL DEFAULT 0,
    ativo          BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_formas_pagamento PRIMARY KEY (id),
    CONSTRAINT uq_formas_pagamento_codigo UNIQUE (codigo),
    CONSTRAINT ck_formas_pagamento_ordem CHECK (ordem_exibicao >= 0),
    -- Troco só em dinheiro
    CONSTRAINT ck_formas_pagamento_troco CHECK (NOT permite_troco OR codigo = 'DINHEIRO')
);

CREATE TABLE pagamentos (
    id                    BIGINT        GENERATED ALWAYS AS IDENTITY,
    pedido_id             BIGINT        NOT NULL,
    forma_pagamento_id    BIGINT        NOT NULL,
    valor                 NUMERIC(10,2) NOT NULL,
    status                VARCHAR(30)   NOT NULL,
    modalidade_pagamento  VARCHAR(30)   NOT NULL,
    troco_para            NUMERIC(10,2),
    valor_troco           NUMERIC(10,2),
    provedor_pagamento    VARCHAR(50),
    referencia_externa    VARCHAR(150),
    chave_idempotencia    UUID          NOT NULL,
    requisicao_hash       VARCHAR(64)   NOT NULL,
    observacoes           TEXT,
    pago_em               TIMESTAMPTZ,
    estornado_em          TIMESTAMPTZ,
    criado_em             TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_pagamentos PRIMARY KEY (id),
    CONSTRAINT uq_pagamentos_chave_idempotencia UNIQUE (chave_idempotencia),
    CONSTRAINT fk_pagamentos_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_pagamentos_forma FOREIGN KEY (forma_pagamento_id)
        REFERENCES formas_pagamento (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_pagamentos_valor CHECK (valor > 0),
    CONSTRAINT ck_pagamentos_status CHECK (status IN ('PENDENTE', 'PAGO', 'CANCELADO', 'RECUSADO',
        'PARCIALMENTE_ESTORNADO', 'ESTORNADO')),
    CONSTRAINT ck_pagamentos_modalidade CHECK (modalidade_pagamento IN ('NO_ATENDIMENTO', 'ONLINE', 'PLATAFORMA')),
    CONSTRAINT ck_pagamentos_troco_para CHECK (troco_para IS NULL OR troco_para >= valor),
    CONSTRAINT ck_pagamentos_valor_troco CHECK (
        (troco_para IS NULL AND valor_troco IS NULL)
        OR (troco_para IS NOT NULL AND valor_troco IS NOT NULL AND valor_troco = troco_para - valor)),
    CONSTRAINT ck_pagamentos_requisicao_hash CHECK (requisicao_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT ck_pagamentos_pago_em CHECK (status NOT IN ('PAGO', 'PARCIALMENTE_ESTORNADO', 'ESTORNADO')
        OR pago_em IS NOT NULL)
);

CREATE TABLE estornos_pagamento (
    id                 BIGINT        GENERATED ALWAYS AS IDENTITY,
    pagamento_id       BIGINT        NOT NULL,
    usuario_id         BIGINT,
    valor              NUMERIC(10,2) NOT NULL,
    motivo             VARCHAR(255)  NOT NULL,
    status             VARCHAR(30)   NOT NULL,
    referencia_externa VARCHAR(150),
    chave_idempotencia UUID          NOT NULL,
    requisicao_hash    VARCHAR(64)   NOT NULL,
    solicitado_em      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    confirmado_em      TIMESTAMPTZ,
    atualizado_em      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_estornos_pagamento PRIMARY KEY (id),
    CONSTRAINT uq_estornos_pagamento_chave UNIQUE (chave_idempotencia),
    CONSTRAINT fk_estornos_pagamento_pagamento FOREIGN KEY (pagamento_id)
        REFERENCES pagamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_estornos_pagamento_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_estornos_pagamento_valor CHECK (valor > 0),
    CONSTRAINT ck_estornos_pagamento_status CHECK (status IN ('PENDENTE', 'PROCESSANDO', 'CONFIRMADO', 'CANCELADO', 'FALHOU')),
    CONSTRAINT ck_estornos_pagamento_hash CHECK (requisicao_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT ck_estornos_pagamento_confirmado CHECK (status <> 'CONFIRMADO' OR confirmado_em IS NOT NULL)
);

CREATE TABLE repasses_plataformas (
    id                 BIGINT        GENERATED ALWAYS AS IDENTITY,
    canal_venda_id     BIGINT        NOT NULL,
    referencia_externa VARCHAR(150),
    periodo_inicio     DATE          NOT NULL,
    periodo_fim        DATE          NOT NULL,
    valor_bruto        NUMERIC(10,2) NOT NULL,
    valor_taxas        NUMERIC(10,2) NOT NULL,
    valor_ajustes      NUMERIC(10,2) NOT NULL DEFAULT 0,
    valor_liquido      NUMERIC(10,2) NOT NULL,
    status             VARCHAR(30)   NOT NULL,
    data_prevista      DATE,
    recebido_em        TIMESTAMPTZ,
    observacoes        TEXT,
    criado_em          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_repasses_plataformas PRIMARY KEY (id),
    CONSTRAINT fk_repasses_plataformas_canal FOREIGN KEY (canal_venda_id)
        REFERENCES canais_venda (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_repasses_periodo CHECK (periodo_fim >= periodo_inicio),
    CONSTRAINT ck_repasses_bruto CHECK (valor_bruto >= 0),
    CONSTRAINT ck_repasses_taxas CHECK (valor_taxas >= 0),
    CONSTRAINT ck_repasses_liquido CHECK (valor_liquido >= 0
        AND valor_liquido = valor_bruto - valor_taxas + valor_ajustes),
    CONSTRAINT ck_repasses_status CHECK (status IN ('PREVISTO', 'RECEBIDO', 'DIVERGENTE', 'CANCELADO')),
    CONSTRAINT ck_repasses_recebido CHECK (status <> 'RECEBIDO' OR recebido_em IS NOT NULL)
);

CREATE TABLE caixas (
    id               BIGINT        GENERATED ALWAYS AS IDENTITY,
    usuario_id       BIGINT        NOT NULL,
    data_referencia  DATE          NOT NULL,
    periodo          VARCHAR(20)   NOT NULL,
    saldo_inicial    NUMERIC(10,2) NOT NULL,
    saldo_esperado   NUMERIC(10,2),
    saldo_informado  NUMERIC(10,2),
    diferenca        NUMERIC(10,2),
    status           VARCHAR(20)   NOT NULL,
    observacoes      TEXT,
    aberto_em        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    fechado_em       TIMESTAMPTZ,
    CONSTRAINT pk_caixas PRIMARY KEY (id),
    CONSTRAINT uq_caixas_data_periodo UNIQUE (data_referencia, periodo),
    CONSTRAINT fk_caixas_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_caixas_periodo CHECK (periodo IN ('ALMOCO', 'JANTAR')),
    CONSTRAINT ck_caixas_saldo_inicial CHECK (saldo_inicial >= 0),
    CONSTRAINT ck_caixas_saldo_esperado CHECK (saldo_esperado IS NULL OR saldo_esperado >= 0),
    CONSTRAINT ck_caixas_saldo_informado CHECK (saldo_informado IS NULL OR saldo_informado >= 0),
    CONSTRAINT ck_caixas_status CHECK (status IN ('ABERTO', 'FECHADO')),
    -- AT-15: caixa fechado precisa de saldos e diferença coerentes
    CONSTRAINT ck_caixas_fechamento CHECK (
        (status = 'ABERTO' AND fechado_em IS NULL AND saldo_informado IS NULL AND diferenca IS NULL)
        OR (status = 'FECHADO' AND fechado_em IS NOT NULL AND saldo_esperado IS NOT NULL
            AND saldo_informado IS NOT NULL AND diferenca IS NOT NULL AND diferenca = saldo_informado - saldo_esperado))
);

CREATE TABLE movimentacoes_caixa (
    id                   BIGINT        GENERATED ALWAYS AS IDENTITY,
    caixa_id             BIGINT        NOT NULL,
    pagamento_id         BIGINT,
    estorno_pagamento_id BIGINT,
    tipo_movimentacao    VARCHAR(30)   NOT NULL,
    valor                NUMERIC(10,2) NOT NULL,
    descricao            VARCHAR(255),
    criado_em            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_movimentacoes_caixa PRIMARY KEY (id),
    CONSTRAINT fk_movimentacoes_caixa_caixa FOREIGN KEY (caixa_id)
        REFERENCES caixas (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_movimentacoes_caixa_pagamento FOREIGN KEY (pagamento_id)
        REFERENCES pagamentos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_movimentacoes_caixa_estorno FOREIGN KEY (estorno_pagamento_id)
        REFERENCES estornos_pagamento (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_movimentacoes_caixa_tipo CHECK (tipo_movimentacao IN ('RECEBIMENTO', 'SUPRIMENTO', 'SANGRIA', 'ESTORNO')),
    CONSTRAINT ck_movimentacoes_caixa_valor CHECK (valor > 0),
    CONSTRAINT ck_movimentacoes_caixa_vinculo CHECK (
        (tipo_movimentacao = 'RECEBIMENTO' AND pagamento_id IS NOT NULL AND estorno_pagamento_id IS NULL)
        OR (tipo_movimentacao = 'ESTORNO' AND estorno_pagamento_id IS NOT NULL AND pagamento_id IS NULL)
        OR (tipo_movimentacao IN ('SUPRIMENTO', 'SANGRIA') AND pagamento_id IS NULL AND estorno_pagamento_id IS NULL))
);

ALTER TABLE pagamentos ADD CONSTRAINT ck_pagamentos_provedor CHECK (referencia_externa IS NULL OR provedor_pagamento IS NOT NULL);
ALTER TABLE movimentacoes_caixa ADD CONSTRAINT ck_movimentacoes_caixa_justificativa CHECK (tipo_movimentacao NOT IN ('SUPRIMENTO','SANGRIA') OR (descricao IS NOT NULL AND btrim(descricao) <> ''));
