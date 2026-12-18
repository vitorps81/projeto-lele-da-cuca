package br.com.leledacuca.api.administracao.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Os códigos (LOJ, WEB, IFO, 99F) são fixos; aqui só se ajustam nome, exibição e recebimento de pedidos. */
public record CanalVendaRequest(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 255) String descricao,
        @Size(max = 500) String urlExterna,
        @NotNull Boolean aceitaPedidos,
        @Min(0) Integer ordemExibicao,
        @NotNull Boolean ativo) {
}
