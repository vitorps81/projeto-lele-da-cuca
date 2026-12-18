package br.com.leledacuca.api.cardapio.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProdutoResponse(
        Long id,
        String codigo,
        String nome,
        String descricao,
        BigDecimal preco,
        String imagemUrl,
        String periodoVenda,
        boolean disponivel,
        boolean destaque,
        boolean participaPromocaoMarmita,
        int ordemExibicao,
        boolean ativo,
        Long categoriaId,
        String categoriaNome) {

    /** Cardápio público agrupado por categoria. */
    public record Cardapio(List<CategoriaCardapio> categorias, PromocaoResponse promocaoMarmita) {
    }

    public record CategoriaCardapio(Long id, String nome, String descricao, String imagemUrl,
            List<ProdutoResponse> produtos) {
    }

    public record ResultadoAcaoEmMassa(String acao, int quantidade) {
    }
}
