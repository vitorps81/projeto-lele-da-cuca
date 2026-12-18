package br.com.leledacuca.api.seguranca.dto;

import java.time.OffsetDateTime;

/** Dados da conta administrativa. Nunca inclui hashes de senha ou PIN. */
public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String telefone,
        boolean emailVerificado,
        boolean pinDefinido,
        OffsetDateTime ultimoAcesso) {
}
