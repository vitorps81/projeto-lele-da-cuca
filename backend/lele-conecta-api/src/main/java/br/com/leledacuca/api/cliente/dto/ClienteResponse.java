package br.com.leledacuca.api.cliente.dto;

import java.time.OffsetDateTime;

public record ClienteResponse(
        Long id,
        String nome,
        String telefone,
        String email,
        boolean emailVerificado,
        boolean possuiConta,
        boolean ativo,
        OffsetDateTime ultimoAcesso,
        OffsetDateTime criadoEm) {
}
