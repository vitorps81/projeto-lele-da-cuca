package br.com.leledacuca.api.administracao.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.administracao.entity.HorarioFuncionamento;

@Component
public class HorarioFuncionamentoMapper {

    public HorarioFuncionamentoResponse paraResponse(HorarioFuncionamento h) {
        return new HorarioFuncionamentoResponse(h.getId(), h.getDiaSemana(), h.getPeriodo().name(),
                h.getHoraAbertura(), h.getHoraFechamento(), h.getInicioPedidosWeb(), h.getFimPedidosWeb(),
                Boolean.TRUE.equals(h.getAtivo()));
    }
}
