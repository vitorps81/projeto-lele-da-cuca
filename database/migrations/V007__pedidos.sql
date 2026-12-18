-- V007 - Pedidos, itens e históricos (TB-11 a TB-14)

CREATE TABLE pedidos (
    id                        BIGINT        GENERATED ALWAYS AS IDENTITY,
    codigo                    VARCHAR(30)   NOT NULL,
    cliente_id                BIGINT,
    canal_venda_id            BIGINT        NOT NULL,
    horario_entrega_id        BIGINT,
    codigo_externo            VARCHAR(100),
    nome_cliente              VARCHAR(150)  NOT NULL,
    telefone_cliente          VARCHAR(20),
    tipo_atendimento          VARCHAR(30)   NOT NULL,
    periodo_atendimento       VARCHAR(20)   NOT NULL,
    status                    VARCHAR(30)   NOT NULL,
    subtotal                  NUMERIC(10,2) NOT NULL,
    desconto                  NUMERIC(10,2) NOT NULL DEFAULT 0,
    taxa_entrega              NUMERIC(10,2) NOT NULL DEFAULT 0,
    valor_total               NUMERIC(10,2) NOT NULL,
    observacoes               TEXT,
    motivo_cancelamento       TEXT,
    data_entrega              DATE,
    chave_idempotencia        UUID,
    requisicao_hash           VARCHAR(64),
    token_acompanhamento_hash VARCHAR(255),
    criado_em                 TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em             TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    finalizado_em             TIMESTAMPTZ,
    cancelado_em              TIMESTAMPTZ,
    contexto_promocional JSONB,
    CONSTRAINT pk_pedidos PRIMARY KEY (id),
    CONSTRAINT uq_pedidos_codigo UNIQUE (codigo),
    CONSTRAINT uq_pedidos_canal_codigo_externo UNIQUE (canal_venda_id, codigo_externo),
    CONSTRAINT uq_pedidos_chave_idempotencia UNIQUE (chave_idempotencia),
    CONSTRAINT uq_pedidos_token_acompanhamento UNIQUE (token_acompanhamento_hash),
    CONSTRAINT fk_pedidos_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (id) ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT fk_pedidos_canal_venda FOREIGN KEY (canal_venda_id)
        REFERENCES canais_venda (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_pedidos_horario_entrega FOREIGN KEY (horario_entrega_id)
        REFERENCES horarios_entrega (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_pedidos_tipo_atendimento CHECK (tipo_atendimento IN ('CONSUMO_LOCAL', 'RETIRADA', 'ENTREGA')),
    CONSTRAINT ck_pedidos_periodo CHECK (periodo_atendimento IN ('ALMOCO', 'JANTAR')),
    CONSTRAINT ck_pedidos_status CHECK (status IN ('PENDENTE', 'EM_PREPARO', 'PRONTO', 'SAIU_PARA_ENTREGA',
        'CONCLUIDO', 'CANCELADO', 'ENTREGA_NAO_REALIZADA')),
    CONSTRAINT ck_pedidos_subtotal CHECK (subtotal >= 0),
    CONSTRAINT ck_pedidos_desconto CHECK (desconto >= 0 AND desconto <= subtotal),
    CONSTRAINT ck_pedidos_taxa CHECK (taxa_entrega >= 0),
    CONSTRAINT ck_pedidos_total CHECK (valor_total >= 0 AND valor_total = subtotal - desconto + taxa_entrega),
    -- AJ03 / AT-05: o hash da requisição acompanha a chave de idempotência
    CONSTRAINT ck_pedidos_requisicao_hash CHECK (
        (chave_idempotencia IS NULL AND requisicao_hash IS NULL)
        OR (chave_idempotencia IS NOT NULL AND requisicao_hash IS NOT NULL AND requisicao_hash ~ '^[0-9a-f]{64}$'))
);

CREATE TABLE itens_pedido (
    id                BIGINT        GENERATED ALWAYS AS IDENTITY,
    pedido_id         BIGINT        NOT NULL,
    produto_id        BIGINT        NOT NULL,
    promocao_id       BIGINT,
    nome_produto      VARCHAR(150)  NOT NULL,
    quantidade        INTEGER       NOT NULL,
    preco_unitario    NUMERIC(10,2) NOT NULL,
    desconto_unitario NUMERIC(10,2) NOT NULL DEFAULT 0,
    valor_total       NUMERIC(10,2) NOT NULL,
    observacoes       TEXT,
    criado_em         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    elegivel_promocao_marmita BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT pk_itens_pedido PRIMARY KEY (id),
    CONSTRAINT fk_itens_pedido_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_itens_pedido_produto FOREIGN KEY (produto_id)
        REFERENCES produtos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_itens_pedido_promocao FOREIGN KEY (promocao_id)
        REFERENCES promocoes (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_itens_pedido_quantidade CHECK (quantidade BETWEEN 1 AND 999),
    CONSTRAINT ck_itens_pedido_preco CHECK (preco_unitario >= 0),
    CONSTRAINT ck_itens_pedido_desconto CHECK (desconto_unitario >= 0 AND desconto_unitario <= preco_unitario),
    CONSTRAINT ck_itens_pedido_total CHECK (valor_total = (preco_unitario - desconto_unitario) * quantidade)
);

CREATE TABLE historico_status_pedido (
    id               BIGINT      GENERATED ALWAYS AS IDENTITY,
    pedido_id        BIGINT      NOT NULL,
    usuario_id       BIGINT,
    status_anterior  VARCHAR(30),
    status_novo      VARCHAR(30) NOT NULL,
    origem_alteracao VARCHAR(30) NOT NULL,
    observacao       TEXT,
    criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_historico_status_pedido PRIMARY KEY (id),
    CONSTRAINT fk_historico_status_pedido_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_historico_status_pedido_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_historico_status_anterior CHECK (status_anterior IS NULL OR status_anterior IN ('PENDENTE',
        'EM_PREPARO', 'PRONTO', 'SAIU_PARA_ENTREGA', 'CONCLUIDO', 'CANCELADO', 'ENTREGA_NAO_REALIZADA')),
    CONSTRAINT ck_historico_status_novo CHECK (status_novo IN ('PENDENTE', 'EM_PREPARO', 'PRONTO',
        'SAIU_PARA_ENTREGA', 'CONCLUIDO', 'CANCELADO', 'ENTREGA_NAO_REALIZADA')),
    -- AJ04: origem do histórico
    CONSTRAINT ck_historico_status_origem CHECK (origem_alteracao IN ('ADMINISTRADOR', 'CLIENTE', 'SISTEMA', 'PLATAFORMA'))
);

CREATE TABLE historico_alteracoes_pedido (
    id               BIGINT       GENERATED ALWAYS AS IDENTITY,
    pedido_id        BIGINT       NOT NULL,
    usuario_id       BIGINT,
    tipo_alteracao   VARCHAR(50)  NOT NULL,
    dados_anteriores JSONB,
    dados_novos      JSONB,
    motivo           VARCHAR(255) NOT NULL,
    criado_em        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_historico_alteracoes_pedido PRIMARY KEY (id),
    CONSTRAINT fk_historico_alteracoes_pedido_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_historico_alteracoes_pedido_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_historico_alteracoes_tipo CHECK (tipo_alteracao IN ('ADICAO_ITEM', 'REMOCAO_ITEM', 'ALTERACAO_QUANTIDADE', 'ALTERACAO_OBSERVACAO', 'ALTERACAO_ENDERECO', 'ALTERACAO_HORARIO', 'RECALCULO_VALORES'))
);

ALTER TABLE pedidos ADD CONSTRAINT ck_pedidos_contexto_promocional CHECK (contexto_promocional IS NULL OR jsonb_typeof(contexto_promocional) = 'object');
