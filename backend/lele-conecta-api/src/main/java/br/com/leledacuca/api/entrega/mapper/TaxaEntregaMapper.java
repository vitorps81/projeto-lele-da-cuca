package br.com.leledacuca.api.entrega.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.entrega.dto.TaxaEntregaResponse;
import br.com.leledacuca.api.entrega.entity.TaxaEntrega;

@Component
public class TaxaEntregaMapper {

    public TaxaEntregaResponse paraResponse(TaxaEntrega t) {
        return new TaxaEntregaResponse(t.getId(), t.getDistanciaMinimaKm(), t.getDistanciaMaximaKm(),
                t.getValorTaxa(), Boolean.TRUE.equals(t.getAtivo()));
    }
}
