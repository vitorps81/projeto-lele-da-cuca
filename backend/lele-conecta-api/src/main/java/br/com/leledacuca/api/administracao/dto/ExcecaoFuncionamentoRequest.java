package br.com.leledacuca.api.administracao.dto;

import java.time.LocalDate;
import java.time.LocalTime;

import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Exceção de funcionamento. Se fechado=true, os horários devem ficar vazios. */
public record ExcecaoFuncionamentoRequest(
        @NotNull LocalDate data,
        @NotNull Periodo periodo,
        @NotNull Boolean fechado,
        LocalTime horaAbertura,
        LocalTime horaFechamento,
        LocalTime inicioPedidosWeb,
        LocalTime fimPedidosWeb,
        @Size(max = 255) String motivo,
        Boolean ativo) {
}
