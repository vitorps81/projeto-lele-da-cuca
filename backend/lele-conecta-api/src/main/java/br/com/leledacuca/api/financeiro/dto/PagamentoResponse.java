package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record PagamentoResponse(
        Long id,
        Long pedidoId,
        String formaPagamentoCodigo,
        String formaPagamentoNome,
        BigDecimal valor,
        String status,
        String modalidade,
        BigDecimal trocoPara,
        BigDecimal valorTroco,
        String referenciaExterna,
        String observacoes,
        OffsetDateTime pagoEm,
        OffsetDateTime estornadoEm,
        OffsetDateTime criadoEm) {

    /**
     * Situação financeira derivada do pedido (AT-13): EM_ABERTO, PARCIAL, PAGO, SEM_COBRANCA
     * ou REEMBOLSO_PENDENTE (pedido cancelado com valor recebido e ainda não estornado).
     */
    public record SituacaoPedido(
            Long pedidoId,
            String pedidoCodigo,
            String pedidoStatus,
            BigDecimal valorTotal,
            BigDecimal totalRecebido,
            BigDecimal totalEstornado,
            BigDecimal totalPendente,
            BigDecimal saldoRecebido,
            BigDecimal saldoEmAberto,
            String situacao,
            List<PagamentoResponse> pagamentos) {
    }
}
