package br.com.leledacuca.api.administracao.dto;

import java.time.LocalTime;

import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** diaSemana segue a ISO-8601: 1 = segunda ... 7 = domingo. */
public record HorarioFuncionamentoRequest(
        @NotNull @Min(1) @Max(7) Integer diaSemana,
        @NotNull Periodo periodo,
        @NotNull LocalTime horaAbertura,
        @NotNull LocalTime horaFechamento,
        LocalTime inicioPedidosWeb,
        LocalTime fimPedidosWeb,
        Boolean ativo) {
}
