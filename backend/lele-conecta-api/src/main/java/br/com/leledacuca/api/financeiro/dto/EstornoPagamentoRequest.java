package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Estorno parcial ou total. "confirmado" = true (padrão) quando a devolução já foi feita. */
public record EstornoPagamentoRequest(
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valor,
        @NotBlank @Size(max = 255) String motivo,
        @Size(max = 150) String referenciaExterna,
        Boolean confirmado) {
}
