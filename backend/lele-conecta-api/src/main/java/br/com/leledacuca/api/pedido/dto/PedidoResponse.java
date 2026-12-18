package br.com.leledacuca.api.pedido.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

import br.com.leledacuca.api.entrega.dto.EntregaResponse;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record PedidoResponse(
        Long id,
        String codigo,
        String canal,
        String canalNome,
        String codigoExterno,
        Long clienteId,
        String nomeCliente,
        String telefoneCliente,
        String tipoAtendimento,
        String periodoAtendimento,
        String status,
        BigDecimal subtotal,
        BigDecimal desconto,
        BigDecimal taxaEntrega,
        BigDecimal valorTotal,
        String observacoes,
        String motivoCancelamento,
        LocalDate dataEntrega,
        Long horarioEntregaId,
        LocalTime horarioEntrega,
        OffsetDateTime criadoEm,
        OffsetDateTime atualizadoEm,
        OffsetDateTime finalizadoEm,
        OffsetDateTime canceladoEm,
        List<Item> itens,
        EntregaResponse entrega,
        List<HistoricoStatus> historicoStatus,
        /** Devolvido apenas na criação de pedidos WEB; guarde-o para acompanhar o pedido. */
        String tokenAcompanhamento) {

    public record Item(
            Long id,
            Long produtoId,
            String nomeProduto,
            int quantidade,
            BigDecimal precoUnitario,
            BigDecimal descontoUnitario,
            BigDecimal valorTotal,
            Long promocaoId,
            String observacoes) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record HistoricoStatus(
            String statusAnterior,
            String statusNovo,
            String origem,
            String observacao,
            OffsetDateTime criadoEm) {
    }

    public record HistoricoAlteracao(
            String tipo,
            String dadosAnteriores,
            String dadosNovos,
            String motivo,
            OffsetDateTime criadoEm) {
    }

    /** Linha de listagem. */
    public record Resumo(
            Long id,
            String codigo,
            String canal,
            String codigoExterno,
            String nomeCliente,
            String tipoAtendimento,
            String periodoAtendimento,
            String status,
            BigDecimal valorTotal,
            LocalDate dataEntrega,
            LocalTime horarioEntrega,
            OffsetDateTime criadoEm) {
    }

    /** Visão pública para acompanhamento por token (sem dados pessoais além do primeiro nome). */
    public record Acompanhamento(
            String codigo,
            String primeiroNome,
            String tipoAtendimento,
            String status,
            BigDecimal valorTotal,
            LocalDate dataEntrega,
            LocalTime horarioEntrega,
            List<Item> itens,
            List<HistoricoStatus> historicoStatus) {
    }

    /** Pedido completo + resumo financeiro (listagem detalhada do Sistema da Loja). */
    public record Detalhado(PedidoResponse pedido, ResumoPagamento pagamento) {
    }

    /** situacao: EM_ABERTO, PARCIAL, PAGO, SEM_COBRANCA ou REEMBOLSO_PENDENTE. */
    public record ResumoPagamento(
            String situacao,
            BigDecimal totalRecebido,
            BigDecimal totalEstornado,
            BigDecimal totalPendente,
            List<PagamentoResumido> pagamentos) {
    }

    public record PagamentoResumido(
            Long id,
            String forma,
            String formaNome,
            BigDecimal valor,
            String status,
            BigDecimal trocoPara,
            BigDecimal valorTroco) {
    }
}
