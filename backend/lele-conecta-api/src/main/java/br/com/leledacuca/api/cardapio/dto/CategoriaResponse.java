package br.com.leledacuca.api.cardapio.dto;

public record CategoriaResponse(
        Long id,
        String nome,
        String descricao,
        String imagemUrl,
        int ordemExibicao,
        boolean ativo) {
}
