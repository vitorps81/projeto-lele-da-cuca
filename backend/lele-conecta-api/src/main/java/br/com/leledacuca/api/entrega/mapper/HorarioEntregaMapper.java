package br.com.leledacuca.api.entrega.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.entrega.dto.HorarioEntregaResponse;
import br.com.leledacuca.api.entrega.entity.HorarioEntrega;

@Component
public class HorarioEntregaMapper {

    public HorarioEntregaResponse paraResponse(HorarioEntrega h) {
        return new HorarioEntregaResponse(h.getId(), h.getCodigo(), h.getHorario(), h.getPeriodo().name(),
                h.getCapacidadeMaxima(), Boolean.TRUE.equals(h.getAtivo()));
    }
}
