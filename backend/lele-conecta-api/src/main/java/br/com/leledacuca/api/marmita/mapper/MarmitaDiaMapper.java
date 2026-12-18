package br.com.leledacuca.api.marmita.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.marmita.dto.MarmitaDiaResponse;
import br.com.leledacuca.api.marmita.entity.MarmitaDia;
import br.com.leledacuca.api.marmita.entity.MarmitaDiaItem;

@Component
public class MarmitaDiaMapper {

    public MarmitaDiaResponse paraResponse(MarmitaDia m) {
        return new MarmitaDiaResponse(m.getId(), m.getData(), m.getTitulo(), m.getDescricao(), m.getObservacoes(),
                m.getStatus().name(), m.getValorNormal(), Boolean.TRUE.equals(m.getPromocaoAtiva()),
                m.getQuantidadeMinimaPromocao(), m.getValorPromocional(), m.getProdutoId(),
                m.getItens().stream().map(this::item).toList(), m.getPublicacao(), m.getPublicadoEm(),
                m.getEncerradoEm());
    }

    private MarmitaDiaResponse.Item item(MarmitaDiaItem i) {
        return new MarmitaDiaResponse.Item(i.getId(), i.getNome(), i.getCategoria().name(),
                Boolean.TRUE.equals(i.getFixo()), Boolean.TRUE.equals(i.getDisponivel()), i.getDescricao());
    }
}
