package br.com.leledacuca.api.cardapio.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PromocaoResponse(
        Long id,
        String nome,
        String descricao,
        String tipoPromocao,
        int quantidadeMinima,
        BigDecimal precoPromocional,
        LocalDate dataInicio,
        LocalDate dataFim,
        boolean ativo,
        boolean vigenteHoje) {
}
