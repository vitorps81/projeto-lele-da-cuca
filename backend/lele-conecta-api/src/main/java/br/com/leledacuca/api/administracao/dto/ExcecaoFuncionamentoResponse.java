package br.com.leledacuca.api.administracao.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record ExcecaoFuncionamentoResponse(
        Long id,
        LocalDate data,
        String periodo,
        boolean fechado,
        LocalTime horaAbertura,
        LocalTime horaFechamento,
        LocalTime inicioPedidosWeb,
        LocalTime fimPedidosWeb,
        String motivo,
        boolean ativo) {
}
