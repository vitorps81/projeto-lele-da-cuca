package br.com.leledacuca.api.cardapio.mapper;

import java.time.LocalDate;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.cardapio.dto.PromocaoResponse;
import br.com.leledacuca.api.cardapio.entity.Promocao;

@Component
public class PromocaoMapper {

    public PromocaoResponse paraResponse(Promocao promocao, LocalDate hoje) {
        return new PromocaoResponse(
                promocao.getId(),
                promocao.getNome(),
                promocao.getDescricao(),
                promocao.getTipoPromocao().name(),
                promocao.getQuantidadeMinima(),
                promocao.getPrecoPromocional(),
                promocao.getDataInicio(),
                promocao.getDataFim(),
                Boolean.TRUE.equals(promocao.getAtivo()),
                promocao.vigenteEm(hoje));
    }
}
