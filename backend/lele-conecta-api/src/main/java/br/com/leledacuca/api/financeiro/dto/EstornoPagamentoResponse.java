package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record EstornoPagamentoResponse(
        Long id,
        Long pagamentoId,
        BigDecimal valor,
        String motivo,
        String status,
        String referenciaExterna,
        OffsetDateTime solicitadoEm,
        OffsetDateTime confirmadoEm) {
}
