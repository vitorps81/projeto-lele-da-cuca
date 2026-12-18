package br.com.leledacuca.api.entrega.dto;

import java.time.LocalTime;

import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record HorarioEntregaRequest(
        @NotBlank @Size(max = 20) String codigo,
        @NotNull LocalTime horario,
        @NotNull Periodo periodo,
        @NotNull @Min(0) @Max(100) Integer capacidadeMaxima,
        Boolean ativo) {
}
