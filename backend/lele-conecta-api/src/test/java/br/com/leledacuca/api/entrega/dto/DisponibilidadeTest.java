package br.com.leledacuca.api.entrega.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.time.LocalDate;
import java.time.LocalTime;

import org.junit.jupiter.api.Test;

class DisponibilidadeTest {

    @Test
    void faixaLotadaNaoFicaDisponivel() {
        HorarioEntregaResponse.Disponibilidade d = new HorarioEntregaResponse.Disponibilidade(1L, "ALM-1200",
                LocalDate.of(2026, 12, 17), LocalTime.of(12, 0), "ALMOCO", 5, 5, 0, false, "Lotada");
        assertFalse(d.disponivel());
        assertEquals(0, d.vagas());
    }
}
