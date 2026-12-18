package br.com.leledacuca.api.cardapio.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.cardapio.dto.CategoriaResponse;
import br.com.leledacuca.api.cardapio.entity.Categoria;

@Component
public class CategoriaMapper {

    public CategoriaResponse paraResponse(Categoria categoria) {
        return new CategoriaResponse(
                categoria.getId(),
                categoria.getNome(),
                categoria.getDescricao(),
                categoria.getImagemUrl(),
                categoria.getOrdemExibicao(),
                Boolean.TRUE.equals(categoria.getAtivo()));
    }
}
