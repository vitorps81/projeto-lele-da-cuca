-- V004 - Cardápio e promoções (TB-08 a TB-10)

CREATE TABLE categorias (
    id             BIGINT       GENERATED ALWAYS AS IDENTITY,
    nome           VARCHAR(100) NOT NULL,
    descricao      VARCHAR(255),
    imagem_url     VARCHAR(500),
    ordem_exibicao INTEGER      NOT NULL DEFAULT 0,
    ativo          BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_categorias PRIMARY KEY (id),
    CONSTRAINT uq_categorias_nome UNIQUE (nome),
    CONSTRAINT ck_categorias_ordem CHECK (ordem_exibicao >= 0)
);

CREATE TABLE produtos (
    id                          BIGINT        GENERATED ALWAYS AS IDENTITY,
    categoria_id                BIGINT        NOT NULL,
    codigo                      VARCHAR(30)   NOT NULL,
    nome                        VARCHAR(150)  NOT NULL,
    nome_busca                  TEXT          NOT NULL,
    descricao                   TEXT,
    preco                       NUMERIC(10,2) NOT NULL,
    imagem_url                  VARCHAR(500),
    periodo_venda               VARCHAR(20)   NOT NULL,
    disponivel                  BOOLEAN       NOT NULL DEFAULT TRUE,
    destaque                    BOOLEAN       NOT NULL DEFAULT FALSE,
    participa_promocao_marmita  BOOLEAN       NOT NULL DEFAULT FALSE,
    ordem_exibicao              INTEGER       NOT NULL DEFAULT 0,
    ativo                       BOOLEAN       NOT NULL DEFAULT TRUE,
    criado_em                   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em               TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_produtos PRIMARY KEY (id),
    CONSTRAINT uq_produtos_codigo UNIQUE (codigo),
    CONSTRAINT fk_produtos_categoria FOREIGN KEY (categoria_id)
        REFERENCES categorias (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_produtos_preco CHECK (preco >= 0),
    CONSTRAINT ck_produtos_periodo CHECK (periodo_venda IN ('ALMOCO', 'JANTAR', 'AMBOS')),
    CONSTRAINT ck_produtos_ordem CHECK (ordem_exibicao >= 0)
);

CREATE TABLE promocoes (
    id                BIGINT        GENERATED ALWAYS AS IDENTITY,
    nome              VARCHAR(150)  NOT NULL,
    descricao         TEXT,
    tipo_promocao     VARCHAR(30)   NOT NULL,
    quantidade_minima INTEGER       NOT NULL,
    preco_promocional NUMERIC(10,2) NOT NULL,
    data_inicio       DATE,
    data_fim          DATE,
    ativo             BOOLEAN       NOT NULL DEFAULT FALSE,
    criado_em         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_promocoes PRIMARY KEY (id),
    CONSTRAINT ck_promocoes_tipo CHECK (tipo_promocao IN ('MARMITA_QUANTIDADE')),
    CONSTRAINT ck_promocoes_quantidade CHECK (quantidade_minima >= 2),
    CONSTRAINT ck_promocoes_preco CHECK (preco_promocional >= 0),
    CONSTRAINT ck_promocoes_datas CHECK (data_inicio IS NULL OR data_fim IS NULL OR data_fim >= data_inicio)
);

ALTER TABLE produtos ADD CONSTRAINT ck_produtos_ativo_disponivel CHECK (ativo OR NOT disponivel);
