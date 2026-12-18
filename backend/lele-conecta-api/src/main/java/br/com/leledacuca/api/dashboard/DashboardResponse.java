package br.com.leledacuca.api.dashboard;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.cardapio.dto.PromocaoResponse;
import br.com.leledacuca.api.entrega.dto.HorarioEntregaResponse;
import br.com.leledacuca.api.financeiro.dto.CaixaResponse;

/**
 * Painel do dia. Importante: "vendas" (pedidos não cancelados) é diferente de "recebimentos"
 * (pagamentos confirmados) e nenhum dos dois é lucro.
 */
public record DashboardResponse(
        LocalDate data,
        HorarioFuncionamentoResponse.Situacao situacaoLoja,
        boolean siteRecebendoPedidos,
        Indicadores indicadores,
        List<VendaCanal> vendasPorCanal,
        List<PedidoRecente> pedidosRecentes,
        List<HorarioEntregaResponse.Disponibilidade> faixasEntrega,
        Recebimentos recebimentos,
        CaixaResponse caixaAtual,
        PromocaoResponse marmitaDoDia) {

    public record Indicadores(
            long totalPedidos,
            long pedidosValidos,
            long emAndamento,
            long concluidos,
            long cancelados,
            long entregasNaoRealizadas,
            BigDecimal valorVendas,
            BigDecimal ticketMedio) {
    }

    public record VendaCanal(String canal, String nome, long pedidos, BigDecimal valor) {
    }

    public record PedidoRecente(Long id, String codigo, String canal, String nomeCliente, String tipoAtendimento,
            String status, BigDecimal valorTotal, OffsetDateTime criadoEm) {
    }

    public record RecebimentoForma(String forma, String nome, BigDecimal valor) {
    }

    public record Recebimentos(List<RecebimentoForma> porForma, BigDecimal totalRecebido, BigDecimal totalEstornado) {
    }
}
