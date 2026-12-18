package br.com.leledacuca.api.financeiro.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.financeiro.dto.PagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.Pagamento;

@Component
public class PagamentoMapper {

    public PagamentoResponse paraResponse(Pagamento p) {
        return new PagamentoResponse(p.getId(), p.getPedidoId(), p.getFormaPagamento().getCodigo(),
                p.getFormaPagamento().getNome(), p.getValor(), p.getStatus().name(), p.getModalidadePagamento().name(),
                p.getTrocoPara(), p.getValorTroco(), p.getReferenciaExterna(), p.getObservacoes(), p.getPagoEm(),
                p.getEstornadoEm(), p.getCriadoEm());
    }
}
