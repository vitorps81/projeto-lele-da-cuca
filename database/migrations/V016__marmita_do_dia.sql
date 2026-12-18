-- V016 - Cardápio diário da Marmita do Dia (gerenciamento, publicação e histórico)
--
-- Cada data tem no máximo um cardápio. Fluxo: PREPARACAO (rascunho) -> PUBLICADO -> ENCERRADO.
-- A publicação guarda uma cópia (snapshot JSONB) do que foi publicado; os clientes só enxergam a publicação.
-- Ao publicar, a API sincroniza o produto vendido (preço/disponibilidade) e cria/atualiza uma linha em
-- "promocoes" com as condições do dia (promocao_id). Essa linha fica com ativo = FALSE para não conflitar
-- com a regra de exclusão das promoções permanentes; quem decide se a promoção vale no dia é o cardápio
-- publicado (promocao_ativa da publicação).

CREATE TABLE marmitas_dia (
    id                         BIGINT        GENERATED ALWAYS AS IDENTITY,
    data                       DATE          NOT NULL,
    produto_id                 BIGINT,
    promocao_id                BIGINT,
    titulo                     VARCHAR(150)  NOT NULL DEFAULT 'Marmita do Dia',
    descricao                  TEXT,
    observacoes                TEXT,
    status                     VARCHAR(20)   NOT NULL DEFAULT 'PREPARACAO',
    valor_normal               NUMERIC(10,2) NOT NULL,
    promocao_ativa             BOOLEAN       NOT NULL DEFAULT FALSE,
    quantidade_minima_promocao INTEGER       NOT NULL DEFAULT 2,
    valor_promocional          NUMERIC(10,2) NOT NULL DEFAULT 19.00,
    publicacao                 JSONB,
    publicado_em               TIMESTAMPTZ,
    encerrado_em               TIMESTAMPTZ,
    criado_em                  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    atualizado_em              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_marmitas_dia PRIMARY KEY (id),
    CONSTRAINT uq_marmitas_dia_data UNIQUE (data),
    CONSTRAINT fk_marmitas_dia_produto FOREIGN KEY (produto_id)
        REFERENCES produtos (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_marmitas_dia_promocao FOREIGN KEY (promocao_id)
        REFERENCES promocoes (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT ck_marmitas_dia_status CHECK (status IN ('PREPARACAO', 'PUBLICADO', 'ENCERRADO')),
    CONSTRAINT ck_marmitas_dia_valor CHECK (valor_normal > 0),
    CONSTRAINT ck_marmitas_dia_quantidade CHECK (quantidade_minima_promocao >= 2),
    CONSTRAINT ck_marmitas_dia_promocional CHECK (valor_promocional > 0
        AND (NOT promocao_ativa OR valor_promocional < valor_normal)),
    CONSTRAINT ck_marmitas_dia_publicacao CHECK (
        (status = 'PREPARACAO')
        OR (publicacao IS NOT NULL AND jsonb_typeof(publicacao) = 'object' AND publicado_em IS NOT NULL)),
    CONSTRAINT ck_marmitas_dia_encerramento CHECK ((status = 'ENCERRADO') = (encerrado_em IS NOT NULL))
);

CREATE TABLE marmitas_dia_itens (
    id             BIGINT       GENERATED ALWAYS AS IDENTITY,
    marmita_dia_id BIGINT       NOT NULL,
    nome           VARCHAR(100) NOT NULL,
    categoria      VARCHAR(30)  NOT NULL DEFAULT 'ACOMPANHAMENTO',
    fixo           BOOLEAN      NOT NULL DEFAULT FALSE,
    disponivel     BOOLEAN      NOT NULL DEFAULT TRUE,
    descricao      VARCHAR(255),
    ordem          INTEGER      NOT NULL DEFAULT 0,
    criado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_marmitas_dia_itens PRIMARY KEY (id),
    CONSTRAINT fk_marmitas_dia_itens_marmita FOREIGN KEY (marmita_dia_id)
        REFERENCES marmitas_dia (id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT ck_marmitas_dia_itens_nome CHECK (btrim(nome) <> ''),
    CONSTRAINT ck_marmitas_dia_itens_categoria CHECK (categoria IN ('PRINCIPAL', 'ACOMPANHAMENTO')),
    CONSTRAINT ck_marmitas_dia_itens_ordem CHECK (ordem >= 0)
);

CREATE UNIQUE INDEX uq_marmitas_dia_itens_nome ON marmitas_dia_itens (marmita_dia_id, lower(btrim(nome)));
CREATE INDEX idx_marmitas_dia_itens_marmita ON marmitas_dia_itens (marmita_dia_id, ordem);
CREATE INDEX idx_marmitas_dia_produto ON marmitas_dia (produto_id) WHERE produto_id IS NOT NULL;
CREATE INDEX idx_marmitas_dia_promocao ON marmitas_dia (promocao_id) WHERE promocao_id IS NOT NULL;

CREATE TRIGGER trg_marmitas_dia_atualizado_em
    BEFORE UPDATE ON marmitas_dia
    FOR EACH ROW EXECUTE FUNCTION fn_atualizar_atualizado_em();

-- Cardápio encerrado é somente leitura (exceto a própria transição para ENCERRADO).
CREATE FUNCTION fn_bloquear_marmita_encerrada()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_TABLE_NAME = 'marmitas_dia' THEN
        IF OLD.status = 'ENCERRADO' THEN
            RAISE EXCEPTION 'Cardápio encerrado não pode ser alterado.';
        END IF;
        RETURN NEW;
    END IF;
    IF EXISTS (SELECT 1 FROM marmitas_dia m
               WHERE m.id = COALESCE(NEW.marmita_dia_id, OLD.marmita_dia_id) AND m.status = 'ENCERRADO') THEN
        RAISE EXCEPTION 'Cardápio encerrado não pode ser alterado.';
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_marmitas_dia_encerrada
    BEFORE UPDATE ON marmitas_dia
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_marmita_encerrada();

CREATE TRIGGER trg_marmitas_dia_itens_encerrada
    BEFORE INSERT OR UPDATE OR DELETE ON marmitas_dia_itens
    FOR EACH ROW EXECUTE FUNCTION fn_bloquear_marmita_encerrada();
