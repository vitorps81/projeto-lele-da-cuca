package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;

import br.com.leledacuca.api.financeiro.entity.Pagamento.Modalidade;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Registro de pagamento pela loja. "confirmado" = true (padrão) quando o valor já foi recebido.
 * Exige o cabeçalho Idempotency-Key (UUID).
 */
public record PagamentoRequest(
        @NotNull Long formaPagamentoId,
        @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal valor,
        @NotNull Modalidade modalidade,
        @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal trocoPara,
        @Size(max = 150) String referenciaExterna,
        @Size(max = 1000) String observacoes,
        Boolean confirmado) {

    public record Cancelamento(@Size(max = 500) String motivo) {
    }
}
