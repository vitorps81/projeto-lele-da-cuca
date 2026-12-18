package br.com.leledacuca.api.cliente.dto;

public record EnderecoResponse(
        Long id,
        String identificacao,
        String cep,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        String referencia,
        boolean principal) {
}
