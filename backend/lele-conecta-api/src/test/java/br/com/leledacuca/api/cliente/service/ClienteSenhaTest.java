package br.com.leledacuca.api.cliente.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import br.com.leledacuca.api.shared.exception.RegraNegocioException;

class ClienteSenhaTest {

    @Test
    void senhaDoClienteExigeLetrasENumeros() {
        assertDoesNotThrow(() -> ClienteService.validarSenhaCliente("marmita19"));
        assertThrows(RegraNegocioException.class, () -> ClienteService.validarSenhaCliente("abc12"));
        assertThrows(RegraNegocioException.class, () -> ClienteService.validarSenhaCliente("somenteletras"));
        assertThrows(RegraNegocioException.class, () -> ClienteService.validarSenhaCliente("12345678"));
    }
}
