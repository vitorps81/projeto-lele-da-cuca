package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Repasse informado manualmente a partir do extrato da plataforma. O valor líquido é calculado. */
public record RepassePlataformaRequest(
        @NotBlank @Size(max = 20) String canal,
        @Size(max = 150) String referenciaExterna,
        @NotNull LocalDate periodoInicio,
        @NotNull LocalDate periodoFim,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valorBruto,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valorTaxas,
        @Digits(integer = 8, fraction = 2) BigDecimal valorAjustes,
        LocalDate dataPrevista,
        @Size(max = 1000) String observacoes) {
}
