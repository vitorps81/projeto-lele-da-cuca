package br.com.leledacuca.api.entrega.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.entrega.dto.ExcecaoHorarioEntregaResponse;
import br.com.leledacuca.api.entrega.entity.ExcecaoHorarioEntrega;

@Component
public class ExcecaoHorarioEntregaMapper {

    public ExcecaoHorarioEntregaResponse paraResponse(ExcecaoHorarioEntrega e) {
        return new ExcecaoHorarioEntregaResponse(e.getId(), e.getHorarioEntregaId(), e.getData(),
                e.getCapacidadeMaxima(), e.getMotivo(), Boolean.TRUE.equals(e.getAtivo()));
    }
}
