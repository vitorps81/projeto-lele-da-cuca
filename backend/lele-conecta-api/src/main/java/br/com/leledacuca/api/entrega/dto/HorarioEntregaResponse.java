package br.com.leledacuca.api.entrega.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record HorarioEntregaResponse(
        Long id,
        String codigo,
        LocalTime horario,
        String periodo,
        int capacidadeMaxima,
        boolean ativo) {

    /** Disponibilidade de uma faixa numa data (capacidade efetiva considera exceções). */
    public record Disponibilidade(
            Long id,
            String codigo,
            LocalDate data,
            LocalTime horario,
            String periodo,
            int capacidade,
            long ocupadas,
            long vagas,
            boolean disponivel,
            String motivoIndisponivel) {
    }
}
