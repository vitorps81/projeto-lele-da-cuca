package br.com.leledacuca.api.entrega.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Destino da entrega. Informe "enderecoId" (endereço salvo do cliente logado) ou os campos do endereço.
 * distanciaKm: distância de rota.
 * TODO dependência externa: com a integração de mapas, a distância passa a ser calculada no servidor
 * (hoje vem do front-end/atendente e é apenas validada contra os limites da loja).
 */
public record EntregaRequest(
        Long enderecoId,
        @Size(max = 150) String nomeDestinatario,
        @Size(max = 20) String telefoneDestinatario,
        @Pattern(regexp = "^\\d{5}-?\\d{3}$", message = "Informe um CEP com 8 dígitos.") String cep,
        @Size(max = 150) String logradouro,
        @Size(max = 20) String numero,
        @Size(max = 150) String complemento,
        @Size(max = 100) String bairro,
        @Size(max = 100) String cidade,
        @Pattern(regexp = "^[A-Za-z]{2}$", message = "Informe a UF com 2 letras.") String estado,
        @Size(max = 255) String referencia,
        @Size(max = 1000) String observacoes,
        @DecimalMin("0.000") @Digits(integer = 5, fraction = 3) BigDecimal distanciaKm) {
}
