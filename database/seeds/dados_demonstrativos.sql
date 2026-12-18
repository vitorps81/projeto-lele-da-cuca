-- Dados DEMONSTRATIVOS do cardápio (não é migração; não usar em produção sem revisar preços com a loja).
-- Os códigos dos produtos seguem os data-produto-id do Web Site App (ex.: almoco-01 -> ALMOCO-01),
-- o que permite ao site ligar cada card do HTML ao produto real da API.
-- Pode ser executado mais de uma vez: categorias e produtos existentes (mesmo nome/código) são mantidos.

INSERT INTO categorias (nome, descricao, ordem_exibicao) VALUES
    ('Marmitas', 'Marmita do Dia (almoço)', 0),
    ('Pratos Principais', 'Pratos do almoço', 1),
    ('Hambúrgueres', 'Hambúrgueres do jantar', 2),
    ('Extras', 'Porções e extras', 3),
    ('Bebidas', 'Bebidas', 4),
    ('Outros', 'Outras delícias', 5)
ON CONFLICT (nome) DO NOTHING;

INSERT INTO produtos (codigo, nome, nome_busca, categoria_id, preco, periodo_venda, participa_promocao_marmita, ordem_exibicao)
SELECT v.codigo, v.nome, v.nome, c.id, v.preco, v.periodo, v.promo, v.ordem
FROM (VALUES
    ('MARMITA-DIA', 'Marmita do Dia', 'Marmitas', 22.00, 'ALMOCO', true, 0),
    ('ALMOCO-01', 'À la minuta de carne', 'Pratos Principais', 35.00, 'ALMOCO', false, 0),
    ('ALMOCO-02', 'À la minuta de carne acebolada', 'Pratos Principais', 38.00, 'ALMOCO', false, 1),
    ('ALMOCO-03', 'À la minuta de frango', 'Pratos Principais', 30.00, 'ALMOCO', false, 2),
    ('ALMOCO-04', 'À la minuta de frango acebolado', 'Pratos Principais', 33.00, 'ALMOCO', false, 3),
    ('ALMOCO-05', 'À la minuta vegetariana', 'Pratos Principais', 28.00, 'ALMOCO', false, 4),
    ('ALMOCO-06', 'À la minuta vegetariana acebolada', 'Pratos Principais', 30.00, 'ALMOCO', false, 5),
    ('ALMOCO-07', 'Parmegiana de carne', 'Pratos Principais', 42.00, 'ALMOCO', false, 6),
    ('ALMOCO-08', 'Parmegiana de frango', 'Pratos Principais', 38.00, 'ALMOCO', false, 7),
    ('NOITE-01', 'Hambúrguer Clássico', 'Hambúrgueres', 24.00, 'JANTAR', false, 0),
    ('NOITE-02', 'Hambúrguer Tradicional', 'Hambúrgueres', 30.00, 'JANTAR', false, 1),
    ('NOITE-03', 'Tradicional + Pasta de Alho', 'Hambúrgueres', 33.00, 'JANTAR', false, 2),
    ('NOITE-04', 'Hambúrguer Costela', 'Hambúrgueres', 37.00, 'JANTAR', false, 3),
    ('NOITE-05', 'Hambúrguer Especial', 'Hambúrgueres', 39.00, 'JANTAR', false, 4),
    ('NOITE-06', 'Hambúrguer Frango Croc Croc', 'Hambúrgueres', 32.00, 'JANTAR', false, 5),
    ('NOITE-07', 'Brisket Clássico', 'Hambúrgueres', 38.00, 'JANTAR', false, 6),
    ('NOITE-08', 'Brisket Provolone', 'Hambúrgueres', 42.00, 'JANTAR', false, 7),
    ('NOITE-09', 'Brisket BBQ', 'Hambúrgueres', 43.00, 'JANTAR', false, 8),
    ('NOITE-10', 'Brisket Picante', 'Hambúrgueres', 43.00, 'JANTAR', false, 9),
    ('NOITE-11', 'Pulled Pork BBQ', 'Hambúrgueres', 35.00, 'JANTAR', false, 10),
    ('NOITE-12', 'Pulled Pork', 'Hambúrgueres', 33.00, 'JANTAR', false, 11),
    ('EXTRA-ARROZ', 'Porção de Arroz', 'Extras', 7.00, 'AMBOS', false, 0),
    ('EXTRA-FEIJAO', 'Porção de Feijão', 'Extras', 7.00, 'AMBOS', false, 1),
    ('EXTRA-SALADA', 'Porção de Salada', 'Extras', 8.00, 'AMBOS', false, 2),
    ('EXTRA-BATATA', 'Porção de Batata Frita', 'Extras', 15.00, 'AMBOS', false, 3),
    ('EXTRA-CARNE', 'Bife Extra de Carne', 'Extras', 15.00, 'AMBOS', false, 4),
    ('EXTRA-CARNE-ACEBOLADA', 'Bife Extra de Carne Acebolada', 'Extras', 17.00, 'AMBOS', false, 5),
    ('EXTRA-FRANGO', 'Bife Extra de Frango', 'Extras', 12.00, 'AMBOS', false, 6),
    ('EXTRA-FRANGO-ACEBOLADO', 'Bife Extra de Frango Acebolado', 'Extras', 14.00, 'AMBOS', false, 7),
    ('EXTRA-OVOS', 'Ovos Extras', 'Extras', 5.00, 'AMBOS', false, 8),
    ('BEBIDA-REFRIGERANTE-LATA', 'Refrigerante Lata', 'Bebidas', 7.00, 'AMBOS', false, 0),
    ('BEBIDA-REFRIGERANTE-GARRAFA', 'Refrigerante Garrafa', 'Bebidas', 12.00, 'AMBOS', false, 1),
    ('BEBIDA-SUCO', 'Suco', 'Bebidas', 9.00, 'AMBOS', false, 2),
    ('BEBIDA-AGUA', 'Água Mineral', 'Bebidas', 5.00, 'AMBOS', false, 3)
) AS v(codigo, nome, categoria, preco, periodo, promo, ordem)
JOIN categorias c ON c.nome = v.categoria
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO produtos (codigo, nome, nome_busca, categoria_id, preco, periodo_venda, descricao, ordem_exibicao)
SELECT 'OUTROS-SOBREMESA', 'Sobremesa do Dia', 'sobremesa do dia', c.id, 10.00, 'AMBOS', 'Consulte a sobremesa disponível no dia.', 0
FROM categorias c WHERE c.nome = 'Outros'
ON CONFLICT (codigo) DO NOTHING;
