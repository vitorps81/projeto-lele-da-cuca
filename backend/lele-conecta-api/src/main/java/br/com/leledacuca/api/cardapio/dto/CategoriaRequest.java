package br.com.leledacuca.api.cardapio.dto;

import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CategoriaRequest(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 255) String descricao,
        @Size(max = 500) String imagemUrl,
        @Min(0) Integer ordemExibicao,
        Boolean ativo) {

    /** Ordenação manual: ids na ordem desejada. */
    public record Reordenacao(@NotEmpty List<@NotNull Long> ids) {
    }
}
