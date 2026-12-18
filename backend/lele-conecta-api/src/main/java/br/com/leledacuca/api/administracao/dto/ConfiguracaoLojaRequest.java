package br.com.leledacuca.api.administracao.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ConfiguracaoLojaRequest(
        @NotBlank @Size(max = 150) String nomeFantasia,
        @Size(max = 150) String razaoSocial,
        @Size(max = 18) String cnpj,
        @Size(max = 2000) String descricao,
        @Size(max = 20) String telefone,
        @Size(max = 20) String whatsapp,
        @Email @Size(max = 150) String email,
        @Size(max = 9) String cep,
        @Size(max = 150) String logradouro,
        @Size(max = 20) String numero,
        @Size(max = 150) String complemento,
        @Size(max = 100) String bairro,
        @Size(max = 100) String cidade,
        @Size(max = 2) String estado,
        @Size(max = 500) String logoUrl,
        @Size(max = 500) String instagramUrl,
        @NotNull Boolean aceitaEntregas,
        @NotNull Boolean aceitaRetiradas,
        @NotNull Boolean aceitaConsumoLocal,
        @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal pedidoMinimo,
        @Size(max = 255) String mensagemLojaFechada,
        @NotNull @DecimalMin("0.000") @Digits(integer = 3, fraction = 3) BigDecimal distanciaEntregaGratisKm,
        @NotNull @DecimalMin("0.001") @Digits(integer = 3, fraction = 3) BigDecimal distanciaMaximaEntregaKm,
        @NotNull @Min(0) @Max(720) Integer antecedenciaMinimaEntregaMinutos) {
}
