package br.com.leledacuca.api.administracao.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.administracao.dto.ExcecaoFuncionamentoResponse;
import br.com.leledacuca.api.administracao.entity.ExcecaoFuncionamento;

@Component
public class ExcecaoFuncionamentoMapper {

    public ExcecaoFuncionamentoResponse paraResponse(ExcecaoFuncionamento e) {
        return new ExcecaoFuncionamentoResponse(e.getId(), e.getData(), e.getPeriodo().name(),
                Boolean.TRUE.equals(e.getFechado()), e.getHoraAbertura(), e.getHoraFechamento(),
                e.getInicioPedidosWeb(), e.getFimPedidosWeb(), e.getMotivo(), Boolean.TRUE.equals(e.getAtivo()));
    }
}
