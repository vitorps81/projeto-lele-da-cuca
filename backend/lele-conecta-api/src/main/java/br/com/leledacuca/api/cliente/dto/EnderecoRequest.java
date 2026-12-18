package br.com.leledacuca.api.cliente.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record EnderecoRequest(
        @Size(max = 50) String identificacao,
        @Pattern(regexp = "^\\d{5}-?\\d{3}$", message = "Informe um CEP com 8 dígitos.") String cep,
        @NotBlank @Size(max = 150) String logradouro,
        @NotBlank @Size(max = 20) String numero,
        @Size(max = 150) String complemento,
        @NotBlank @Size(max = 100) String bairro,
        @NotBlank @Size(max = 100) String cidade,
        @NotBlank @Pattern(regexp = "^[A-Za-z]{2}$", message = "Informe a UF com 2 letras.") String estado,
        @Size(max = 255) String referencia,
        Boolean principal) {
}
