package br.com.leledacuca.api.administracao.dto;

public record CanalVendaResponse(
        Long id,
        String codigo,
        String nome,
        String descricao,
        String tipoCanal,
        String urlExterna,
        boolean aceitaPedidos,
        boolean integracaoAtiva,
        int ordemExibicao,
        boolean ativo) {
}
