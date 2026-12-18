package br.com.leledacuca.api.dashboard;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** Consultas agregadas do painel (SQL direto, somente leitura). */
@Repository
public class DashboardRepository {

    private final NamedParameterJdbcTemplate jdbc;

    public DashboardRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public DashboardResponse.Indicadores indicadores(LocalDate data, String fuso) {
        String sql = """
                select count(*) as total,
                       count(*) filter (where status <> 'CANCELADO') as validos,
                       count(*) filter (where status in ('PENDENTE','EM_PREPARO','PRONTO','SAIU_PARA_ENTREGA')) as andamento,
                       count(*) filter (where status = 'CONCLUIDO') as concluidos,
                       count(*) filter (where status = 'CANCELADO') as cancelados,
                       count(*) filter (where status = 'ENTREGA_NAO_REALIZADA') as nao_realizadas,
                       coalesce(sum(valor_total) filter (where status <> 'CANCELADO'), 0) as vendas
                from pedidos
                where (criado_em at time zone cast(:fuso as text))::date = :data
                """;
        return jdbc.queryForObject(sql, parametros(data, fuso), (rs, i) -> {
            long validos = rs.getLong("validos");
            BigDecimal vendas = rs.getBigDecimal("vendas");
            BigDecimal ticket = validos == 0 ? BigDecimal.ZERO.setScale(2)
                    : vendas.divide(BigDecimal.valueOf(validos), 2, java.math.RoundingMode.HALF_UP);
            return new DashboardResponse.Indicadores(rs.getLong("total"), validos, rs.getLong("andamento"),
                    rs.getLong("concluidos"), rs.getLong("cancelados"), rs.getLong("nao_realizadas"), vendas, ticket);
        });
    }

    public List<DashboardResponse.VendaCanal> vendasPorCanal(LocalDate data, String fuso) {
        String sql = """
                select c.codigo, c.nome,
                       count(p.id) filter (where p.status <> 'CANCELADO') as pedidos,
                       coalesce(sum(p.valor_total) filter (where p.status <> 'CANCELADO'), 0) as valor
                from canais_venda c
                left join pedidos p on p.canal_venda_id = c.id
                     and (p.criado_em at time zone cast(:fuso as text))::date = :data
                group by c.id, c.codigo, c.nome, c.ordem_exibicao
                order by c.ordem_exibicao
                """;
        return jdbc.query(sql, parametros(data, fuso), (rs, i) -> new DashboardResponse.VendaCanal(
                rs.getString("codigo"), rs.getString("nome"), rs.getLong("pedidos"), rs.getBigDecimal("valor")));
    }

    public List<DashboardResponse.PedidoRecente> pedidosRecentes(LocalDate data, String fuso, int limite) {
        String sql = """
                select p.id, p.codigo, c.codigo as canal, p.nome_cliente, p.tipo_atendimento, p.status,
                       p.valor_total, p.criado_em
                from pedidos p join canais_venda c on c.id = p.canal_venda_id
                where (p.criado_em at time zone cast(:fuso as text))::date = :data
                order by p.criado_em desc, p.id desc
                limit :limite
                """;
        MapSqlParameterSource parametros = parametros(data, fuso).addValue("limite", limite);
        return jdbc.query(sql, parametros, (rs, i) -> new DashboardResponse.PedidoRecente(rs.getLong("id"),
                rs.getString("codigo"), rs.getString("canal"), rs.getString("nome_cliente"),
                rs.getString("tipo_atendimento"), rs.getString("status"), rs.getBigDecimal("valor_total"),
                rs.getObject("criado_em", OffsetDateTime.class)));
    }

    /** Recebimentos confirmados no dia (pela data do pagamento), por forma. */
    public List<DashboardResponse.RecebimentoForma> recebimentosPorForma(LocalDate data, String fuso) {
        String sql = """
                select f.codigo, f.nome, coalesce(sum(pg.valor), 0) as valor
                from pagamentos pg join formas_pagamento f on f.id = pg.forma_pagamento_id
                where pg.status in ('PAGO','PARCIALMENTE_ESTORNADO','ESTORNADO')
                  and (pg.pago_em at time zone cast(:fuso as text))::date = :data
                group by f.codigo, f.nome, f.ordem_exibicao
                order by f.ordem_exibicao
                """;
        return jdbc.query(sql, parametros(data, fuso), (rs, i) -> new DashboardResponse.RecebimentoForma(
                rs.getString("codigo"), rs.getString("nome"), rs.getBigDecimal("valor")));
    }

    public BigDecimal estornosConfirmados(LocalDate data, String fuso) {
        String sql = """
                select coalesce(sum(valor), 0) from estornos_pagamento
                where status = 'CONFIRMADO' and (confirmado_em at time zone cast(:fuso as text))::date = :data
                """;
        return jdbc.queryForObject(sql, parametros(data, fuso), BigDecimal.class);
    }

    private static MapSqlParameterSource parametros(LocalDate data, String fuso) {
        return new MapSqlParameterSource(Map.of("data", data, "fuso", fuso));
    }
}
