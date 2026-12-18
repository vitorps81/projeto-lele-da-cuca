package br.com.leledacuca.api.entrega.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ExcecaoHorarioEntregaRequest(
        @NotNull Long horarioEntregaId,
        @NotNull LocalDate data,
        @NotNull @Min(0) @Max(100) Integer capacidadeMaxima,
        @NotBlank @Size(max = 255) String motivo,
        Boolean ativo) {
}
