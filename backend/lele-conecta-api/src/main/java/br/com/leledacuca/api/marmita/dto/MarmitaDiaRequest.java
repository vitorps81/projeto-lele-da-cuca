package br.com.leledacuca.api.marmita.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import br.com.leledacuca.api.marmita.entity.MarmitaDiaItem.Categoria;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Salvamento do rascunho do cardápio diário (substitui os dados e a lista de alimentos). */
public record MarmitaDiaRequest(
        @Size(max = 150) String titulo,
        @Size(max = 2000) String descricao,
        @Size(max = 2000) String observacoes,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valorNormal,
        Boolean promocaoAtiva,
        @Min(2) Integer quantidadeMinimaPromocao,
        @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valorPromocional,
        Long produtoId,
        @NotNull @Size(max = 60) List<@Valid @NotNull Item> itens) {

    public record Item(
            @NotBlank @Size(max = 100) String nome,
            Categoria categoria,
            Boolean fixo,
            Boolean disponivel,
            @Size(max = 255) String descricao) {
    }

    /** Criação de cardápio para uma data, opcionalmente copiando os alimentos de outro cardápio. */
    public record Criacao(
            @NotNull LocalDate data,
            Long copiarDeId,
            @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valorNormal) {
    }
}
