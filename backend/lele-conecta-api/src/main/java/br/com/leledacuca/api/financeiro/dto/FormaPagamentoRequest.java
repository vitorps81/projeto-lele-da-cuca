package br.com.leledacuca.api.financeiro.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Código e "permite troco" são fixos (troco só em dinheiro). */
public record FormaPagamentoRequest(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 255) String descricao,
        @Min(0) Integer ordemExibicao,
        @NotNull Boolean ativo) {
}
