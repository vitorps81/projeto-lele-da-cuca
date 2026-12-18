# Lelé Conecta — Relacionamentos

Todas as FKs usam ON UPDATE RESTRICT. Cardinalidade do filho para o pai depende da nulabilidade; do pai para o filho é 0:N, exceto entregas.pedido_id (0:1). Pedido confirmado exige ao menos um item por regra transacional.

| Filho | Atributo | Pai | Obrigatório | ON DELETE | ON UPDATE |
|---|---|---|---|---|---|
| recuperacoes_senha | usuario_id | usuarios(id) | Sim | CASCADE | RESTRICT |
| eventos_seguranca | usuario_id | usuarios(id) | Não | SET NULL | RESTRICT |
| eventos_seguranca | cliente_id | clientes(id) | Não | SET NULL | RESTRICT |
| enderecos | cliente_id | clientes(id) | Sim | CASCADE | RESTRICT |
| recuperacoes_senha_clientes | cliente_id | clientes(id) | Sim | CASCADE | RESTRICT |
| verificacoes_email_clientes | cliente_id | clientes(id) | Sim | CASCADE | RESTRICT |
| produtos | categoria_id | categorias(id) | Sim | RESTRICT | RESTRICT |
| pedidos | cliente_id | clientes(id) | Não | SET NULL | RESTRICT |
| pedidos | canal_venda_id | canais_venda(id) | Sim | RESTRICT | RESTRICT |
| pedidos | horario_entrega_id | horarios_entrega(id) | Não | RESTRICT | RESTRICT |
| itens_pedido | pedido_id | pedidos(id) | Sim | RESTRICT | RESTRICT |
| itens_pedido | produto_id | produtos(id) | Sim | RESTRICT | RESTRICT |
| itens_pedido | promocao_id | promocoes(id) | Não | RESTRICT | RESTRICT |
| historico_status_pedido | pedido_id | pedidos(id) | Sim | RESTRICT | RESTRICT |
| historico_status_pedido | usuario_id | usuarios(id) | Não | RESTRICT | RESTRICT |
| historico_alteracoes_pedido | pedido_id | pedidos(id) | Sim | RESTRICT | RESTRICT |
| historico_alteracoes_pedido | usuario_id | usuarios(id) | Não | RESTRICT | RESTRICT |
| entregas | pedido_id | pedidos(id) | Sim | RESTRICT | RESTRICT |
| entregas | endereco_id | enderecos(id) | Não | SET NULL | RESTRICT |
| excecoes_horarios_entrega | horario_entrega_id | horarios_entrega(id) | Sim | RESTRICT | RESTRICT |
| pagamentos | pedido_id | pedidos(id) | Sim | RESTRICT | RESTRICT |
| pagamentos | forma_pagamento_id | formas_pagamento(id) | Sim | RESTRICT | RESTRICT |
| estornos_pagamento | pagamento_id | pagamentos(id) | Sim | RESTRICT | RESTRICT |
| estornos_pagamento | usuario_id | usuarios(id) | Não | RESTRICT | RESTRICT |
| repasses_plataformas | canal_venda_id | canais_venda(id) | Sim | RESTRICT | RESTRICT |
| caixas | usuario_id | usuarios(id) | Sim | RESTRICT | RESTRICT |
| movimentacoes_caixa | caixa_id | caixas(id) | Sim | RESTRICT | RESTRICT |
| movimentacoes_caixa | pagamento_id | pagamentos(id) | Não | RESTRICT | RESTRICT |
| movimentacoes_caixa | estorno_pagamento_id | estornos_pagamento(id) | Não | RESTRICT | RESTRICT |
