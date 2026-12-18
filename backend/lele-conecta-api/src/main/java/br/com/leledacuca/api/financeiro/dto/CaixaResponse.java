package br.com.leledacuca.api.financeiro.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record CaixaResponse(
        Long id,
        LocalDate dataReferencia,
        String periodo,
        String status,
        BigDecimal saldoInicial,
        BigDecimal recebimentos,
        BigDecimal suprimentos,
        BigDecimal sangrias,
        BigDecimal estornos,
        BigDecimal saldoCalculado,
        BigDecimal saldoEsperado,
        BigDecimal saldoInformado,
        BigDecimal diferenca,
        String observacoes,
        OffsetDateTime abertoEm,
        OffsetDateTime fechadoEm,
        List<Movimento> movimentos) {

    public record Movimento(
            Long id,
            String tipo,
            BigDecimal valor,
            String descricao,
            Long pagamentoId,
            Long estornoPagamentoId,
            OffsetDateTime criadoEm) {
    }
}
