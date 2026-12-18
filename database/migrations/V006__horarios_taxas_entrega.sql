-- V006 - Faixas de entrega, taxas e exceções (TB-15, TB-17, TB-18)

CREATE TABLE horarios_entrega (
    id                BIGINT      GENERATED ALWAYS AS IDENTITY,
    codigo            VARCHAR(20) NOT NULL,
    horario           TIME        NOT NULL,
    periodo           VARCHAR(30) NOT NULL,
    capacidade_maxima INTEGER     NOT NULL DEFAULT 5,
    ativo             BOOLEAN     NOT NULL DEFAULT TRUE,
    criado_em         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_horarios_entrega PRIMARY KEY (id),
    CONSTRAINT uq_horarios_entrega_codigo UNIQUE (codigo),
    CONSTRAINT uq_horarios_entrega_horario_periodo UNIQUE (horario, periodo),
    CONSTRAINT ck_horarios_entrega_periodo CHECK (periodo IN ('ALMOCO', 'JANTAR')),
    CONSTRAINT ck_horarios_entrega_capacidade CHECK (capacidade_maxima > 0)
);

CREATE TABLE taxas_entrega (
    id                  BIGINT        GENERATED ALWAYS AS IDENTITY,
    distancia_minima_km NUMERIC(6,3)  NOT NULL,
    distancia_maxima_km NUMERIC(6,3)  NOT NULL,
    valor_taxa          NUMERIC(10,2) NOT NULL,
    ativo               BOOLEAN       NOT NULL DEFAULT TRUE,
    criado_em           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_taxas_entrega PRIMARY KEY (id),
    CONSTRAINT ck_taxas_entrega_minima CHECK (distancia_minima_km >= 0),
    CONSTRAINT ck_taxas_entrega_faixa CHECK (distancia_maxima_km > distancia_minima_km),
    CONSTRAINT ck_taxas_entrega_valor CHECK (valor_taxa >= 0)
);

CREATE TABLE excecoes_horarios_entrega (
    id                 BIGINT       GENERATED ALWAYS AS IDENTITY,
    horario_entrega_id BIGINT       NOT NULL,
    data               DATE         NOT NULL,
    capacidade_maxima  INTEGER      NOT NULL,
    ativo              BOOLEAN      NOT NULL DEFAULT TRUE,
    motivo             VARCHAR(255),
    criado_em          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_excecoes_horarios_entrega PRIMARY KEY (id),
    CONSTRAINT uq_excecoes_horarios_entrega_horario_data UNIQUE (horario_entrega_id, data),
    CONSTRAINT fk_excecoes_horarios_entrega_horario FOREIGN KEY (horario_entrega_id)
        REFERENCES horarios_entrega (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_excecoes_horarios_entrega_capacidade CHECK (capacidade_maxima >= 0)
);
