-- V008 - Entregas (TB-16)

CREATE TABLE entregas (
    id                    BIGINT       GENERATED ALWAYS AS IDENTITY,
    pedido_id             BIGINT       NOT NULL,
    endereco_id           BIGINT,
    tipo_entrega          VARCHAR(30)  NOT NULL,
    nome_destinatario     VARCHAR(150) NOT NULL,
    telefone_destinatario VARCHAR(20),
    cep                   VARCHAR(8),
    logradouro            VARCHAR(150),
    numero                VARCHAR(20),
    complemento           VARCHAR(150),
    bairro                VARCHAR(100),
    cidade                VARCHAR(100),
    estado                CHAR(2),
    referencia            VARCHAR(255),
    observacoes           TEXT,
    distancia_km          NUMERIC(8,3),
    saiu_para_entrega_em  TIMESTAMPTZ,
    entregue_em           TIMESTAMPTZ,
    criado_em             TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em         TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_entregas PRIMARY KEY (id),
    CONSTRAINT uq_entregas_pedido UNIQUE (pedido_id),
    CONSTRAINT fk_entregas_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_entregas_endereco FOREIGN KEY (endereco_id)
        REFERENCES enderecos (id) ON DELETE SET NULL ON UPDATE RESTRICT,
    -- PROPRIA: entregador da loja; PLATAFORMA: logística do iFood/99Food
    CONSTRAINT ck_entregas_tipo CHECK (tipo_entrega IN ('PROPRIA', 'PLATAFORMA')),
    CONSTRAINT ck_entregas_cep CHECK (cep IS NULL OR cep ~ '^[0-9]{8}$'),
    CONSTRAINT ck_entregas_estado CHECK (estado IS NULL OR estado ~ '^[A-Z]{2}$'),
    CONSTRAINT ck_entregas_distancia CHECK (distancia_km IS NULL OR distancia_km >= 0),
    CONSTRAINT ck_entregas_endereco_propria CHECK (tipo_entrega <> 'PROPRIA' OR
        (telefone_destinatario IS NOT NULL AND logradouro IS NOT NULL AND numero IS NOT NULL AND bairro IS NOT NULL
         AND cidade IS NOT NULL AND estado IS NOT NULL)),
    CONSTRAINT ck_entregas_datas CHECK (entregue_em IS NULL OR
        (saiu_para_entrega_em IS NOT NULL AND entregue_em >= saiu_para_entrega_em))
);
