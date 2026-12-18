package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public record RepassePlataformaResponse(
        Long id,
        String canal,
        String canalNome,
        String referenciaExterna,
        LocalDate periodoInicio,
        LocalDate periodoFim,
        BigDecimal valorBruto,
        BigDecimal valorTaxas,
        BigDecimal valorAjustes,
        BigDecimal valorLiquido,
        String status,
        LocalDate dataPrevista,
        OffsetDateTime recebidoEm,
        String observacoes) {
}
