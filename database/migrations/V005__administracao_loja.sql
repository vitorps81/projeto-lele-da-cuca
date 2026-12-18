-- V005 - Administração da loja (TB-25 a TB-28)

CREATE TABLE canais_venda (
    id               BIGINT       GENERATED ALWAYS AS IDENTITY,
    codigo           VARCHAR(20)  NOT NULL,
    nome             VARCHAR(100) NOT NULL,
    descricao        VARCHAR(255),
    tipo_canal       VARCHAR(30)  NOT NULL,
    url_externa      VARCHAR(500),
    aceita_pedidos   BOOLEAN      NOT NULL DEFAULT TRUE,
    integracao_ativa BOOLEAN      NOT NULL DEFAULT FALSE,
    ordem_exibicao   INTEGER      NOT NULL DEFAULT 0,
    ativo            BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_canais_venda PRIMARY KEY (id),
    CONSTRAINT uq_canais_venda_codigo UNIQUE (codigo),
    CONSTRAINT ck_canais_venda_tipo CHECK (tipo_canal IN ('INTERNO', 'PROPRIO_DIGITAL', 'EXTERNO')),
    CONSTRAINT ck_canais_venda_ordem CHECK (ordem_exibicao >= 0)
);

CREATE TABLE configuracoes_loja (
    id                                  BIGINT        NOT NULL,
    nome_fantasia                       VARCHAR(150)  NOT NULL,
    razao_social                        VARCHAR(150),
    cnpj                                VARCHAR(14),
    descricao                           TEXT,
    telefone                            VARCHAR(20),
    whatsapp                            VARCHAR(20),
    email                               VARCHAR(150),
    cep                                 VARCHAR(8),
    logradouro                          VARCHAR(150),
    numero                              VARCHAR(20),
    complemento                         VARCHAR(150),
    bairro                              VARCHAR(100),
    cidade                              VARCHAR(100),
    estado                              CHAR(2),
    logo_url                            VARCHAR(500),
    instagram_url                       VARCHAR(500),
    fuso_horario                        VARCHAR(60)   NOT NULL,
    aceita_entregas                     BOOLEAN       NOT NULL DEFAULT TRUE,
    aceita_retiradas                    BOOLEAN       NOT NULL DEFAULT TRUE,
    aceita_consumo_local                BOOLEAN       NOT NULL DEFAULT TRUE,
    pedido_minimo                       NUMERIC(10,2) NOT NULL DEFAULT 0,
    mensagem_loja_fechada               VARCHAR(255),
    distancia_entrega_gratis_km         NUMERIC(6,3)  NOT NULL DEFAULT 4.000,
    distancia_maxima_entrega_km         NUMERIC(6,3)  NOT NULL,
    antecedencia_minima_entrega_minutos INTEGER       NOT NULL DEFAULT 30,
    criado_em                           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em                       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_configuracoes_loja PRIMARY KEY (id),
    CONSTRAINT ck_configuracoes_loja_id_unico CHECK (id = 1),
    CONSTRAINT ck_configuracoes_loja_cnpj CHECK (cnpj IS NULL OR cnpj ~ '^[0-9]{14}$'),
    CONSTRAINT ck_configuracoes_loja_cep CHECK (cep IS NULL OR cep ~ '^[0-9]{8}$'),
    CONSTRAINT ck_configuracoes_loja_estado CHECK (estado IS NULL OR estado ~ '^[A-Z]{2}$'),
    CONSTRAINT ck_configuracoes_loja_pedido_minimo CHECK (pedido_minimo >= 0),
    CONSTRAINT ck_configuracoes_loja_distancia_gratis CHECK (distancia_entrega_gratis_km >= 0),
    CONSTRAINT ck_configuracoes_loja_distancia_maxima CHECK (distancia_maxima_entrega_km > 0
        AND distancia_maxima_entrega_km >= distancia_entrega_gratis_km),
    CONSTRAINT ck_configuracoes_loja_antecedencia CHECK (antecedencia_minima_entrega_minutos BETWEEN 0 AND 720)
);

CREATE TABLE horarios_funcionamento (
    id                 BIGINT      GENERATED ALWAYS AS IDENTITY,
    dia_semana         SMALLINT    NOT NULL,
    periodo            VARCHAR(30) NOT NULL,
    hora_abertura      TIME        NOT NULL,
    hora_fechamento    TIME        NOT NULL,
    inicio_pedidos_web TIME,
    fim_pedidos_web    TIME,
    ativo              BOOLEAN     NOT NULL DEFAULT TRUE,
    criado_em          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_horarios_funcionamento PRIMARY KEY (id),
    CONSTRAINT uq_horarios_funcionamento_dia_periodo UNIQUE (dia_semana, periodo),
    -- ISO 8601: 1 = segunda ... 7 = domingo
    CONSTRAINT ck_horarios_funcionamento_dia CHECK (dia_semana BETWEEN 1 AND 7),
    -- AT-18: sem INTEGRAL
    CONSTRAINT ck_horarios_funcionamento_periodo CHECK (periodo IN ('ALMOCO', 'JANTAR')),
    CONSTRAINT ck_horarios_funcionamento_horas CHECK (hora_fechamento > hora_abertura),
    CONSTRAINT ck_horarios_funcionamento_web CHECK (
        (inicio_pedidos_web IS NULL AND fim_pedidos_web IS NULL)
        OR (inicio_pedidos_web IS NOT NULL AND fim_pedidos_web IS NOT NULL
            AND fim_pedidos_web > inicio_pedidos_web
            AND fim_pedidos_web <= hora_fechamento))
);

CREATE TABLE excecoes_funcionamento (
    id                 BIGINT       GENERATED ALWAYS AS IDENTITY,
    data               DATE         NOT NULL,
    periodo            VARCHAR(20)  NOT NULL,
    fechado            BOOLEAN      NOT NULL DEFAULT TRUE,
    hora_abertura      TIME,
    hora_fechamento    TIME,
    inicio_pedidos_web TIME,
    fim_pedidos_web    TIME,
    motivo             VARCHAR(255),
    ativo              BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_excecoes_funcionamento PRIMARY KEY (id),
    CONSTRAINT uq_excecoes_funcionamento_data_periodo UNIQUE (data, periodo),
    CONSTRAINT ck_excecoes_funcionamento_periodo CHECK (periodo IN ('ALMOCO', 'JANTAR')),
    CONSTRAINT ck_excecoes_funcionamento_horas CHECK (
        (fechado AND hora_abertura IS NULL AND hora_fechamento IS NULL
            AND inicio_pedidos_web IS NULL AND fim_pedidos_web IS NULL)
        OR (NOT fechado AND hora_abertura IS NOT NULL AND hora_fechamento IS NOT NULL
            AND hora_fechamento > hora_abertura)),
    CONSTRAINT ck_excecoes_funcionamento_web CHECK (
        (inicio_pedidos_web IS NULL AND fim_pedidos_web IS NULL)
        OR (inicio_pedidos_web IS NOT NULL AND fim_pedidos_web IS NOT NULL
            AND fim_pedidos_web > inicio_pedidos_web AND fim_pedidos_web <= hora_fechamento))
);
