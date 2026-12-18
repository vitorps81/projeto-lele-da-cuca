package br.com.leledacuca.api.entrega.dto;

import java.math.BigDecimal;

public record TaxaEntregaResponse(
        Long id,
        BigDecimal distanciaMinimaKm,
        BigDecimal distanciaMaximaKm,
        BigDecimal valorTaxa,
        boolean ativo) {

    public record Calculo(BigDecimal distanciaKm, BigDecimal valorTaxa, boolean gratis) {
    }
}
