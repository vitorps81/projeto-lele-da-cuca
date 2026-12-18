package br.com.leledacuca.api.entrega.dto;

import java.time.LocalDate;

public record ExcecaoHorarioEntregaResponse(
        Long id,
        Long horarioEntregaId,
        LocalDate data,
        int capacidadeMaxima,
        String motivo,
        boolean ativo) {
}
