package br.com.leledacuca.api.shared.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

class NormalizacaoUtilTest {

    @Test
    void buscaRemoveAcentosEspacosEMaiusculas() {
        assertEquals("feijoada da lele", NormalizacaoUtil.busca("  Feijoada   da  LELÉ "));
    }

    @Test
    void telefoneSomenteDigitosEValidacao() {
        assertEquals("51999998888", NormalizacaoUtil.somenteDigitos("(51) 99999-8888"));
        assertTrue(NormalizacaoUtil.telefoneValido("5133334444"));
        assertFalse(NormalizacaoUtil.telefoneValido("999998888"));
    }

    @Test
    void textoVazioViraNulo() {
        assertNull(NormalizacaoUtil.textoOuNulo("   "));
        assertEquals("a b", NormalizacaoUtil.textoOuNulo(" a   b "));
    }

    @Test
    void dinheiroComDuasCasas() {
        assertEquals(new BigDecimal("19.00"), NormalizacaoUtil.dinheiro(new BigDecimal("19")));
        assertEquals(new BigDecimal("10.13"), NormalizacaoUtil.dinheiro(new BigDecimal("10.125")));
        assertEquals(new BigDecimal("19.99"), NormalizacaoUtil.dinheiro(new BigDecimal("19.985")));
        assertEquals(new BigDecimal("25.15"), NormalizacaoUtil.dinheiro(new BigDecimal("25.145")));
    }
}
