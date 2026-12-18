package br.com.leledacuca.api.cardapio.dto;

import java.math.BigDecimal;
import java.util.List;

import br.com.leledacuca.api.cardapio.entity.Produto.PeriodoVenda;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProdutoRequest(
        @NotNull Long categoriaId,
        @Size(max = 30) String codigo,
        @NotBlank @Size(max = 150) String nome,
        @Size(max = 2000) String descricao,
        @NotNull @DecimalMin(value = "0.01") @DecimalMax("99999999.99") @Digits(integer = 8, fraction = 2) BigDecimal preco,
        @Size(max = 500) String imagemUrl,
        @NotNull PeriodoVenda periodoVenda,
        Boolean disponivel,
        Boolean destaque,
        Boolean participaPromocaoMarmita,
        @Min(0) Integer ordemExibicao,
        Boolean ativo) {

    public enum Acao {
        ATIVAR,
        DESATIVAR,
        DISPONIBILIZAR,
        INDISPONIBILIZAR,
        DESTACAR,
        REMOVER_DESTAQUE,
        INCLUIR_PROMOCAO_MARMITA,
        EXCLUIR_PROMOCAO_MARMITA,
        MOVER_CATEGORIA
    }

    /** Ação em massa transacional: aplica em todos ou em nenhum. */
    public record AcaoEmMassa(
            @NotEmpty @Size(max = 500) List<@NotNull Long> ids,
            @NotNull Acao acao,
            Long categoriaId) {
    }

    public record Reordenacao(@NotEmpty List<@NotNull Long> ids) {
    }
}
