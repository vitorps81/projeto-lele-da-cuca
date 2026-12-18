package br.com.leledacuca.api.seguranca.auth;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import br.com.leledacuca.api.seguranca.service.UsuarioService;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;

class SenhaEPinTest {

    @Test
    void senhaAdministrativaPrecisaSerForte() {
        assertDoesNotThrow(() -> UsuarioService.validarSenhaForte("Lele@Cuca2026"));
        assertThrows(RegraNegocioException.class, () -> UsuarioService.validarSenhaForte("curta1!A"));
        assertThrows(RegraNegocioException.class, () -> UsuarioService.validarSenhaForte("semsimbolo2026A"));
        assertThrows(RegraNegocioException.class, () -> UsuarioService.validarSenhaForte("SEMMINUSCULA@2026"));
    }

    @Test
    void pinTemSeisDigitosENaoEhPrevisivel() {
        assertDoesNotThrow(() -> PinService.validarPin("482913"));
        assertThrows(RegraNegocioException.class, () -> PinService.validarPin("12345"));
        assertThrows(RegraNegocioException.class, () -> PinService.validarPin("111111"));
        assertThrows(RegraNegocioException.class, () -> PinService.validarPin("123456"));
        assertThrows(RegraNegocioException.class, () -> PinService.validarPin("12a456"));
    }
}
