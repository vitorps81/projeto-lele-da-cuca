-- V015 - Dados iniciais reais (não demonstrativos).
-- A conta administrativa NÃO é criada aqui: a API cria o usuário id=1 na primeira
-- inicialização a partir das variáveis ADMIN_EMAIL / ADMIN_SENHA (sem senha no Git).

INSERT INTO configuracoes_loja (id, nome_fantasia, fuso_horario, aceita_entregas, aceita_retiradas,
    aceita_consumo_local, pedido_minimo, distancia_entrega_gratis_km, distancia_maxima_entrega_km,
    antecedencia_minima_entrega_minutos)
VALUES (1, 'Lelé da Cuca', 'America/Sao_Paulo', TRUE, TRUE, TRUE, 0, 4.000, 7.500, 30);

INSERT INTO canais_venda (codigo, nome, descricao, tipo_canal, aceita_pedidos, integracao_ativa, ordem_exibicao) VALUES
    ('LOJ', 'Sistema da Loja', 'Pedidos registrados no Sistema da Loja', 'INTERNO', TRUE, FALSE, 1),
    ('WEB', 'Web Site App', 'Pedidos feitos pelos clientes no Web Site App', 'PROPRIO_DIGITAL', TRUE, FALSE, 2),
    ('IFO', 'iFood', 'Pedidos recebidos pelo iFood (registro manual)', 'EXTERNO', TRUE, FALSE, 3),
    ('99F', '99Food', 'Pedidos recebidos pelo 99Food (registro manual)', 'EXTERNO', TRUE, FALSE, 4);

-- Almoço: segunda (1) a sexta (5), 11:30–14:00, pedidos Web 09:00–14:00
INSERT INTO horarios_funcionamento (dia_semana, periodo, hora_abertura, hora_fechamento, inicio_pedidos_web, fim_pedidos_web)
SELECT d, 'ALMOCO', TIME '11:30', TIME '14:00', TIME '09:00', TIME '14:00' FROM generate_series(1, 5) AS d;

-- Jantar: quarta (3) a sexta (5), 19:00–22:00, pedidos Web 18:30–22:00
INSERT INTO horarios_funcionamento (dia_semana, periodo, hora_abertura, hora_fechamento, inicio_pedidos_web, fim_pedidos_web)
SELECT d, 'JANTAR', TIME '19:00', TIME '22:00', TIME '18:30', TIME '22:00' FROM generate_series(3, 5) AS d;

INSERT INTO horarios_entrega (codigo, horario, periodo, capacidade_maxima) VALUES
    ('HOR-001', '11:30', 'ALMOCO', 5),
    ('HOR-002', '12:00', 'ALMOCO', 5),
    ('HOR-003', '12:30', 'ALMOCO', 5),
    ('HOR-004', '13:00', 'ALMOCO', 5),
    ('HOR-005', '13:30', 'ALMOCO', 5),
    ('HOR-006', '19:30', 'JANTAR', 5),
    ('HOR-007', '20:00', 'JANTAR', 5),
    ('HOR-008', '20:30', 'JANTAR', 5),
    ('HOR-009', '21:00', 'JANTAR', 5),
    ('HOR-010', '21:30', 'JANTAR', 5);

-- Única faixa aprovada: grátis até 4 km.
-- TODO decisão pendente: faixas intermediárias entre 4 km e 7,5 km ainda não foram aprovadas.
-- Enquanto não houver faixa cadastrada, a API recusa entregas acima de 4 km.
-- Gratuidade definida em configuracoes_loja; nenhuma faixa paga inicial.

INSERT INTO formas_pagamento (codigo, nome, permite_troco, ordem_exibicao) VALUES
    ('PIX', 'PIX', FALSE, 1),
    ('DINHEIRO', 'Dinheiro', TRUE, 2),
    ('CREDITO', 'Cartão de crédito', FALSE, 3),
    ('DEBITO', 'Cartão de débito', FALSE, 4),
    ('BANRICOMPRAS', 'Banricompras', FALSE, 5),
    ('VALE_REFEICAO', 'Vale-refeição', FALSE, 6),
    ('VALE_ALIMENTACAO', 'Vale-alimentação', FALSE, 7),
    ('VOUCHER', 'Voucher', FALSE, 8),
    ('PLATAFORMA', 'Pago na plataforma (registro técnico)', FALSE, 9);

-- Promoção Marmita do Dia: 2 ou mais unidades elegíveis por R$ 19,00 cada.
INSERT INTO promocoes (nome, descricao, tipo_promocao, quantidade_minima, preco_promocional, ativo)
VALUES ('Marmita do Dia', 'A partir de 2 marmitas elegíveis (podem ser diferentes), R$ 19,00 cada.',
        'MARMITA_QUANTIDADE', 2, 19.00, FALSE);
