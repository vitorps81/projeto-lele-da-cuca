package br.com.leledacuca.api.cardapio.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.leledacuca.api.cardapio.entity.Promocao.TipoPromocao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PromocaoRequest(
        @NotBlank @Size(max = 150) String nome,
        @Size(max = 2000) String descricao,
        @NotNull TipoPromocao tipoPromocao,
        @NotNull @Min(2) Integer quantidadeMinima,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal precoPromocional,
        LocalDate dataInicio,
        LocalDate dataFim,
        Boolean ativo) {
}
