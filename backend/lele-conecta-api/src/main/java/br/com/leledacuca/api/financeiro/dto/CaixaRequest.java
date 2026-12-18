package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Abertura do caixa físico (data padrão: hoje). */
public record CaixaRequest(
        LocalDate dataReferencia,
        @NotNull Periodo periodo,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal saldoInicial,
        @Size(max = 1000) String observacoes) {

    /** Suprimento ou sangria. */
    public record Movimento(
            @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valor,
            @NotBlank @Size(max = 255) String descricao) {
    }

    public record Fechamento(
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal saldoInformado,
            @Size(max = 1000) String observacoes) {
    }
}
