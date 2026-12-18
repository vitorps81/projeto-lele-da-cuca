package br.com.leledacuca.api.entrega.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

public record EntregaResponse(
        Long id,
        Long pedidoId,
        String tipoEntrega,
        String nomeDestinatario,
        String telefoneDestinatario,
        String cep,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        String referencia,
        String observacoes,
        BigDecimal distanciaKm,
        OffsetDateTime saiuParaEntregaEm,
        OffsetDateTime entregueEm) {

    /** Linha do painel de entregas do dia. */
    public record Painel(
            String pedidoCodigo,
            String canal,
            String status,
            LocalDate dataEntrega,
            LocalTime horario,
            String periodo,
            BigDecimal valorTotal,
            EntregaResponse entrega) {
    }
}
