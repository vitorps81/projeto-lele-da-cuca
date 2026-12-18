# Ordem de execução

| Migração | Responsabilidade |
|---|---|
| V001__extensoes.sql | unaccent, pg_trgm, btree_gist |
| V002__funcoes_auxiliares.sql | Funções de normalização e atualização temporal |
| V003__usuarios_clientes_seguranca.sql | 7 tabelas de segurança e clientes |
| V004__cardapio_promocoes.sql | 3 tabelas de cardápio |
| V005__administracao_loja.sql | 4 tabelas administrativas |
| V006__horarios_taxas_entrega.sql | 3 tabelas de horários, taxas e exceções |
| V007__pedidos.sql | 4 tabelas de pedidos |
| V008__entregas.sql | Tabela entregas |
| V009__pagamentos_financeiro.sql | 6 tabelas financeiras |
| V010__sequencias_comerciais.sql | Sequências LOJ, WEB, IFO, 99F |
| V011__restricoes_complementares.sql | Restrições adicionais e exclusões |
| V012__indices.sql | Índices funcionais, parciais e de consulta |
| V013__triggers.sql | Triggers de normalização e atualização |
| V014__views.sql | Views de consulta e indicadores |
| V015__dados_iniciais.sql | 4 canais, 9 formas, 10 horários, 8 períodos, configuração e promoção inativa; sem credenciais ou taxas fictícias |
| V016__marmita_do_dia.sql | Cardápio diário da Marmita do Dia (marmitas_dia e marmitas_dia_itens), publicação e bloqueio após encerramento |

Manter Flyway desativado até revisão dos 15 scripts. Executar primeiro em banco de teste, validar estrutura, integridade e concorrência; depois executar no banco de desenvolvimento. Não editar migrações aplicadas; usar V016 em diante. Não executar seeds demonstrativos em produção.

Seed opcional (somente desenvolvimento/apresentação): `seeds/dados_demonstrativos.sql` cadastra as categorias e os 35 produtos do Web Site App (códigos = data-produto-id em maiúsculas). Preços iguais aos exibidos hoje no site; confirmar com a loja antes de produção.
