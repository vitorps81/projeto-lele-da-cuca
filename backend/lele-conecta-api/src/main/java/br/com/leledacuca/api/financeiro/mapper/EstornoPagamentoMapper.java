package br.com.leledacuca.api.financeiro.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.financeiro.dto.EstornoPagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;

@Component
public class EstornoPagamentoMapper {

    public EstornoPagamentoResponse paraResponse(EstornoPagamento e) {
        return new EstornoPagamentoResponse(e.getId(), e.getPagamentoId(), e.getValor(), e.getMotivo(),
                e.getStatus().name(), e.getReferenciaExterna(), e.getSolicitadoEm(), e.getConfirmadoEm());
    }
}
