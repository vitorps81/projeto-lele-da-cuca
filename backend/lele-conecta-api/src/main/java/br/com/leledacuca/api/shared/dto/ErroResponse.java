package br.com.leledacuca.api.shared.dto;

import java.time.OffsetDateTime;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonInclude;

/** Formato único de erro da API. "campos" traz os erros de validação por campo. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErroResponse(
        OffsetDateTime timestamp,
        int status,
        String erro,
        String mensagem,
        String caminho,
        Map<String, String> campos) {
}
