package br.com.leledacuca.api.cardapio.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.cardapio.dto.ProdutoResponse;
import br.com.leledacuca.api.cardapio.entity.Produto;

@Component
public class ProdutoMapper {

    public ProdutoResponse paraResponse(Produto produto) {
        return new ProdutoResponse(
                produto.getId(),
                produto.getCodigo(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getPreco(),
                produto.getImagemUrl(),
                produto.getPeriodoVenda().name(),
                Boolean.TRUE.equals(produto.getDisponivel()),
                Boolean.TRUE.equals(produto.getDestaque()),
                Boolean.TRUE.equals(produto.getParticipaPromocaoMarmita()),
                produto.getOrdemExibicao(),
                Boolean.TRUE.equals(produto.getAtivo()),
                produto.getCategoria().getId(),
                produto.getCategoria().getNome());
    }
}
