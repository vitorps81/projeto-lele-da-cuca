-- V003 - Usuário administrativo, clientes e segurança (TB-01 a TB-07)

CREATE TABLE usuarios (
    id                  BIGINT       NOT NULL,
    nome                VARCHAR(100) NOT NULL,
    email               VARCHAR(150) NOT NULL,
    telefone            VARCHAR(20),
    senha_hash          VARCHAR(255) NOT NULL,
    pin_hash            VARCHAR(255),
    email_verificado    BOOLEAN      NOT NULL DEFAULT FALSE,
    telefone_verificado BOOLEAN      NOT NULL DEFAULT FALSE,
    ativo               BOOLEAN      NOT NULL DEFAULT TRUE,
    ultimo_acesso       TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_usuarios PRIMARY KEY (id),
    -- Uma única conta administrativa (id fixo 1).
    CONSTRAINT ck_usuarios_id_unico CHECK (id = 1)
);

CREATE TABLE clientes (
    id                  BIGINT       GENERATED ALWAYS AS IDENTITY,
    nome                VARCHAR(150) NOT NULL,
    nome_busca          TEXT         NOT NULL,
    telefone            VARCHAR(20),
    email               VARCHAR(150),
    senha_hash          VARCHAR(255),
    email_verificado    BOOLEAN      NOT NULL DEFAULT FALSE,
    telefone_verificado BOOLEAN      NOT NULL DEFAULT FALSE,
    ativo               BOOLEAN      NOT NULL DEFAULT TRUE,
    ultimo_acesso       TIMESTAMPTZ,
    criado_em           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_clientes PRIMARY KEY (id)
);

CREATE TABLE recuperacoes_senha (
    id           BIGINT       GENERATED ALWAYS AS IDENTITY,
    usuario_id   BIGINT       NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    canal_envio  VARCHAR(20)  NOT NULL,
    tentativas   INTEGER      NOT NULL DEFAULT 0,
    expira_em    TIMESTAMPTZ  NOT NULL,
    utilizado_em TIMESTAMPTZ,
    revogado_em  TIMESTAMPTZ,
    criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_recuperacoes_senha PRIMARY KEY (id),
    CONSTRAINT uq_recuperacoes_senha_token UNIQUE (token_hash),
    CONSTRAINT fk_recuperacoes_senha_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT ck_recuperacoes_senha_canal CHECK (canal_envio IN ('EMAIL', 'SMS')),
    CONSTRAINT ck_recuperacoes_senha_tentativas CHECK (tentativas BETWEEN 0 AND 5)
);

CREATE TABLE eventos_seguranca (
    id          BIGINT       GENERATED ALWAYS AS IDENTITY,
    usuario_id  BIGINT,
    cliente_id  BIGINT,
    tipo_evento VARCHAR(50)  NOT NULL,
    sucesso     BOOLEAN      NOT NULL,
    endereco_ip INET,
    descricao   VARCHAR(255),
    criado_em   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_eventos_seguranca PRIMARY KEY (id),
    CONSTRAINT fk_eventos_seguranca_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE SET NULL ON UPDATE RESTRICT,
    CONSTRAINT fk_eventos_seguranca_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (id) ON DELETE SET NULL ON UPDATE RESTRICT
);

CREATE TABLE enderecos (
    id            BIGINT       GENERATED ALWAYS AS IDENTITY,
    cliente_id    BIGINT       NOT NULL,
    identificacao VARCHAR(50),
    cep           VARCHAR(8),
    logradouro    VARCHAR(150) NOT NULL,
    numero        VARCHAR(20)  NOT NULL,
    complemento   VARCHAR(150),
    bairro        VARCHAR(100) NOT NULL,
    cidade        VARCHAR(100) NOT NULL,
    estado        CHAR(2)      NOT NULL,
    referencia    VARCHAR(255),
    principal     BOOLEAN      NOT NULL DEFAULT FALSE,
    ativo         BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_enderecos PRIMARY KEY (id),
    CONSTRAINT fk_enderecos_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT ck_enderecos_cep CHECK (cep IS NULL OR cep ~ '^[0-9]{8}$'),
    CONSTRAINT ck_enderecos_estado CHECK (estado ~ '^[A-Z]{2}$')
);

CREATE TABLE recuperacoes_senha_clientes (
    id           BIGINT       GENERATED ALWAYS AS IDENTITY,
    cliente_id   BIGINT       NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    canal_envio  VARCHAR(20)  NOT NULL,
    tentativas   INTEGER      NOT NULL DEFAULT 0,
    expira_em    TIMESTAMPTZ  NOT NULL,
    utilizado_em TIMESTAMPTZ,
    revogado_em  TIMESTAMPTZ,
    criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_recuperacoes_senha_clientes PRIMARY KEY (id),
    CONSTRAINT uq_recuperacoes_senha_clientes_token UNIQUE (token_hash),
    CONSTRAINT fk_recuperacoes_senha_clientes_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT ck_recuperacoes_senha_clientes_canal CHECK (canal_envio IN ('EMAIL', 'SMS')),
    CONSTRAINT ck_recuperacoes_senha_clientes_tentativas CHECK (tentativas BETWEEN 0 AND 5)
);

CREATE TABLE verificacoes_email_clientes (
    id           BIGINT       GENERATED ALWAYS AS IDENTITY,
    cliente_id   BIGINT       NOT NULL,
    token_hash   VARCHAR(255) NOT NULL,
    tentativas   INTEGER      NOT NULL DEFAULT 0,
    expira_em    TIMESTAMPTZ  NOT NULL,
    utilizado_em TIMESTAMPTZ,
    revogado_em  TIMESTAMPTZ,
    criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_verificacoes_email_clientes PRIMARY KEY (id),
    CONSTRAINT uq_verificacoes_email_clientes_token UNIQUE (token_hash),
    CONSTRAINT fk_verificacoes_email_clientes_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT ck_verificacoes_email_clientes_tentativas CHECK (tentativas BETWEEN 0 AND 5)
);

ALTER TABLE usuarios ADD CONSTRAINT ck_usuarios_contatos CHECK (btrim(email) <> '' AND (NOT telefone_verificado OR telefone IS NOT NULL));
ALTER TABLE clientes ADD CONSTRAINT ck_clientes_contatos CHECK ((senha_hash IS NULL OR email IS NOT NULL) AND (NOT email_verificado OR email IS NOT NULL) AND (NOT telefone_verificado OR telefone IS NOT NULL));
ALTER TABLE eventos_seguranca ADD CONSTRAINT ck_eventos_seguranca_titular CHECK (usuario_id IS NULL OR cliente_id IS NULL);
ALTER TABLE recuperacoes_senha ADD CONSTRAINT ck_recuperacoes_senha_validade CHECK (expira_em > criado_em AND (utilizado_em IS NULL OR utilizado_em >= criado_em) AND (revogado_em IS NULL OR revogado_em >= criado_em));
ALTER TABLE recuperacoes_senha_clientes ADD CONSTRAINT ck_recuperacoes_senha_clientes_validade CHECK (expira_em > criado_em AND (utilizado_em IS NULL OR utilizado_em >= criado_em) AND (revogado_em IS NULL OR revogado_em >= criado_em));
ALTER TABLE verificacoes_email_clientes ADD CONSTRAINT ck_verificacoes_email_clientes_validade CHECK (expira_em > criado_em AND (utilizado_em IS NULL OR utilizado_em >= criado_em) AND (revogado_em IS NULL OR revogado_em >= criado_em));
