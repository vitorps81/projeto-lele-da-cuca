# Histórico de alterações

- Modelagem inicial consolidada: 28 tabelas, 29 FKs, 339 atributos antes de AT-17.
- AJ-01 a AJ-07: verificações de contato, revogação de códigos, hashes de requisição, origem do status, falha de entrega, reserva de estornos e antecipação manual.
- AT-01 a AT-20: complementações registradas no dicionário; AT-17 removeu aceita_pedidos_web (338 atributos); AT-18 removeu INTEGRAL dos horários.
- 17/12/2026: correção de numeração e contagens; aprovação de dois atributos promocionais (340), tentativa de entrega sem nova reserva e controle de estornos por pedido e pagamento.
- Implementação física e testes ainda pendentes.
- 18/12/2026: V016 (Marmita do Dia: cardápio diário, itens, publicação e encerramento). Integração do Back-end com o Sistema da Loja e o Web Site App; seed de produtos do site em seeds/dados_demonstrativos.sql. Migrações V001–V016 aplicadas e validadas pelo Hibernate (ddl-auto=validate) em PostgreSQL 16.
