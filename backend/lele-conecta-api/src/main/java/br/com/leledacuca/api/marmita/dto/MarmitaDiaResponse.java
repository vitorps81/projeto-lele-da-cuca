package br.com.leledacuca.api.marmita.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.JsonNode;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record MarmitaDiaResponse(
        Long id,
        LocalDate data,
        String titulo,
        String descricao,
        String observacoes,
        String status,
        BigDecimal valorNormal,
        boolean promocaoAtiva,
        int quantidadeMinimaPromocao,
        BigDecimal valorPromocional,
        Long produtoId,
        List<Item> itens,
        JsonNode publicacao,
        OffsetDateTime publicadoEm,
        OffsetDateTime encerradoEm) {

    public record Item(Long id, String nome, String categoria, boolean fixo, boolean disponivel, String descricao) {
    }

    /** Cardápio publicado do dia, para o Web Site App (nunca expõe rascunhos). */
    public record Publica(
            LocalDate data,
            String titulo,
            String status,
            BigDecimal valorNormal,
            boolean promocaoAtiva,
            int quantidadeMinimaPromocao,
            BigDecimal valorPromocional,
            String observacoes,
            Long produtoId,
            String produtoCodigo,
            boolean disponivelParaVenda,
            List<ItemPublico> itens) {
    }

    public record ItemPublico(String nome, String categoria) {
    }
}
