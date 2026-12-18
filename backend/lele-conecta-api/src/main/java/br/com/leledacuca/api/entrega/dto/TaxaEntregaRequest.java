package br.com.leledacuca.api.entrega.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public record TaxaEntregaRequest(
        @NotNull @DecimalMin("0.000") @Digits(integer = 3, fraction = 3) BigDecimal distanciaMinimaKm,
        @NotNull @DecimalMin("0.001") @Digits(integer = 3, fraction = 3) BigDecimal distanciaMaximaKm,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valorTaxa,
        Boolean ativo) {
}
