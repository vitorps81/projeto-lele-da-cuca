-- V012 - Índices de busca, unicidade funcional e chaves estrangeiras

-- Unicidade funcional de e-mail
CREATE UNIQUE INDEX uq_usuarios_email ON usuarios (lower(email));
CREATE UNIQUE INDEX uq_clientes_email ON clientes (lower(email)) WHERE email IS NOT NULL;

-- Busca aproximada (pg_trgm)
CREATE INDEX idx_clientes_nome_busca_trgm ON clientes USING gin (nome_busca gin_trgm_ops);
CREATE INDEX idx_clientes_telefone ON clientes (telefone) WHERE telefone IS NOT NULL;
CREATE INDEX idx_produtos_nome_busca_trgm ON produtos USING gin (nome_busca gin_trgm_ops);

-- Cardápio
CREATE INDEX idx_produtos_categoria ON produtos (categoria_id);
CREATE INDEX idx_produtos_vitrine ON produtos (categoria_id, ordem_exibicao) WHERE ativo AND disponivel;
CREATE INDEX idx_categorias_ordem ON categorias (ordem_exibicao) WHERE ativo;

-- Segurança
CREATE INDEX idx_eventos_seguranca_usuario ON eventos_seguranca (usuario_id, criado_em DESC);
CREATE INDEX idx_eventos_seguranca_cliente ON eventos_seguranca (cliente_id, criado_em DESC);
CREATE INDEX idx_eventos_seguranca_ip ON eventos_seguranca (endereco_ip, tipo_evento, criado_em DESC);
CREATE INDEX idx_enderecos_cliente ON enderecos (cliente_id);

-- Pedidos
CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id, criado_em DESC);
CREATE INDEX idx_pedidos_canal_criado ON pedidos (canal_venda_id, criado_em DESC);
CREATE INDEX idx_pedidos_status ON pedidos (status, criado_em DESC);
CREATE INDEX idx_pedidos_faixa_data ON pedidos (horario_entrega_id, data_entrega)
    WHERE horario_entrega_id IS NOT NULL;
CREATE INDEX idx_pedidos_criado_em ON pedidos (criado_em DESC);
CREATE INDEX idx_itens_pedido_pedido ON itens_pedido (pedido_id);
CREATE INDEX idx_itens_pedido_produto ON itens_pedido (produto_id);
CREATE INDEX idx_itens_pedido_promocao ON itens_pedido (promocao_id) WHERE promocao_id IS NOT NULL;
CREATE INDEX idx_historico_status_pedido ON historico_status_pedido (pedido_id, criado_em);
CREATE INDEX idx_historico_status_usuario ON historico_status_pedido (usuario_id);
CREATE INDEX idx_historico_alteracoes_pedido ON historico_alteracoes_pedido (pedido_id, criado_em);
CREATE INDEX idx_historico_alteracoes_usuario ON historico_alteracoes_pedido (usuario_id);

-- Entregas
CREATE INDEX idx_entregas_endereco ON entregas (endereco_id);

-- Financeiro
CREATE INDEX idx_pagamentos_pedido ON pagamentos (pedido_id);
CREATE INDEX idx_pagamentos_forma ON pagamentos (forma_pagamento_id);
CREATE INDEX idx_pagamentos_pago_em ON pagamentos (pago_em) WHERE pago_em IS NOT NULL;
CREATE INDEX idx_estornos_pagamento ON estornos_pagamento (pagamento_id);
CREATE INDEX idx_estornos_usuario ON estornos_pagamento (usuario_id);
CREATE INDEX idx_repasses_canal ON repasses_plataformas (canal_venda_id, periodo_inicio);
CREATE INDEX idx_caixas_usuario ON caixas (usuario_id);
CREATE INDEX idx_movimentacoes_caixa ON movimentacoes_caixa (caixa_id, criado_em);

-- Recuperação
CREATE INDEX idx_recuperacoes_senha_usuario ON recuperacoes_senha (usuario_id);
CREATE INDEX idx_recuperacoes_senha_clientes_cliente ON recuperacoes_senha_clientes (cliente_id);
CREATE INDEX idx_verificacoes_email_clientes_cliente ON verificacoes_email_clientes (cliente_id);
CREATE INDEX idx_excecoes_horarios_entrega_data ON excecoes_horarios_entrega (data);

CREATE INDEX idx_pedidos_periodo_criado ON pedidos (periodo_atendimento, criado_em DESC);
CREATE INDEX idx_produtos_destaque ON produtos (ordem_exibicao, id) WHERE ativo AND disponivel AND destaque;
CREATE INDEX idx_recuperacoes_senha_expira ON recuperacoes_senha (expira_em);
CREATE INDEX idx_recuperacoes_senha_clientes_expira ON recuperacoes_senha_clientes (expira_em);
CREATE INDEX idx_verificacoes_email_clientes_expira ON verificacoes_email_clientes (expira_em);
