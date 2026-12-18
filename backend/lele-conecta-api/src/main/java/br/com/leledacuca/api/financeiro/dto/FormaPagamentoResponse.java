package br.com.leledacuca.api.financeiro.dto;

public record FormaPagamentoResponse(
        Long id,
        String codigo,
        String nome,
        String descricao,
        boolean permiteTroco,
        int ordemExibicao,
        boolean ativo) {
}
