package br.com.leledacuca.api.shared.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class HashUtilTest {

    @Test
    void sha256TemSessentaEQuatroCaracteresHex() {
        String hash = HashUtil.sha256Hex("lele");
        assertEquals(64, hash.length());
        assertTrue(hash.matches("[0-9a-f]{64}"));
        assertEquals(hash, HashUtil.sha256Hex("lele"));
    }

    @Test
    void hmacDependeDoSegredo() {
        assertNotEquals(HashUtil.hmacSha256Hex("segredo-a", "123456"), HashUtil.hmacSha256Hex("segredo-b", "123456"));
    }

    @Test
    void codigoNumericoTemSeisDigitos() {
        for (int i = 0; i < 50; i++) {
            assertTrue(HashUtil.codigoNumerico(6).matches("\\d{6}"));
        }
    }

    @Test
    void comparacaoEmTempoConstante() {
        assertTrue(HashUtil.iguais("abc", "abc"));
        assertFalse(HashUtil.iguais("abc", "abd"));
        assertFalse(HashUtil.iguais(null, "abc"));
    }
}
