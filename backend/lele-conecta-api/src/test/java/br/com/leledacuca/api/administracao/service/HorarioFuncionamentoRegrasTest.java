package br.com.leledacuca.api.administracao.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.LocalTime;

import org.junit.jupiter.api.Test;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse.Janela;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;

class HorarioFuncionamentoRegrasTest {

    private static final Janela ALMOCO = new Janela(LocalDate.of(2026, 12, 17), "ALMOCO", LocalTime.of(11, 30),
            LocalTime.of(14, 0), LocalTime.of(9, 0), LocalTime.of(14, 0), false);

    @Test
    void pedidosPeloSiteNoAlmocoDas9As14() {
        assertTrue(ALMOCO.aceitaWebEm(LocalTime.of(9, 0)));
        assertTrue(ALMOCO.aceitaWebEm(LocalTime.of(13, 59)));
        assertFalse(ALMOCO.aceitaWebEm(LocalTime.of(14, 0)));
        assertFalse(ALMOCO.aceitaWebEm(LocalTime.of(8, 59)));
    }

    @Test
    void lojaAbertaDas1130As14() {
        assertFalse(ALMOCO.abertaEm(LocalTime.of(11, 0)));
        assertTrue(ALMOCO.abertaEm(LocalTime.of(12, 0)));
    }

    @Test
    void validacaoDeHorarios() {
        assertDoesNotThrow(() -> HorarioFuncionamentoService.validarHoras(LocalTime.of(19, 0), LocalTime.of(22, 0),
                LocalTime.of(18, 30), LocalTime.of(22, 0)));
        assertThrows(RegraNegocioException.class, () -> HorarioFuncionamentoService.validarHoras(LocalTime.of(14, 0),
                LocalTime.of(11, 30), null, null));
        assertThrows(RegraNegocioException.class, () -> HorarioFuncionamentoService.validarHoras(LocalTime.of(11, 30),
                LocalTime.of(14, 0), LocalTime.of(9, 0), null));
        assertThrows(RegraNegocioException.class, () -> HorarioFuncionamentoService.validarHoras(LocalTime.of(11, 30),
                LocalTime.of(14, 0), LocalTime.of(9, 0), LocalTime.of(15, 0)));
    }
}
