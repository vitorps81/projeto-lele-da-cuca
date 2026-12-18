package br.com.leledacuca.api.pedido.mapper;

import java.util.List;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.entrega.dto.EntregaResponse;
import br.com.leledacuca.api.pedido.dto.PedidoResponse;
import br.com.leledacuca.api.pedido.entity.HistoricoAlteracaoPedido;
import br.com.leledacuca.api.pedido.entity.HistoricoStatusPedido;
import br.com.leledacuca.api.pedido.entity.ItemPedido;
import br.com.leledacuca.api.pedido.entity.Pedido;

@Component
public class PedidoMapper {

    public PedidoResponse paraResponse(Pedido p, EntregaResponse entrega, List<HistoricoStatusPedido> historico,
            String tokenAcompanhamento) {
        return new PedidoResponse(
                p.getId(),
                p.getCodigo(),
                p.getCanalVenda().getCodigo(),
                p.getCanalVenda().getNome(),
                p.getCodigoExterno(),
                p.getClienteId(),
                p.getNomeCliente(),
                p.getTelefoneCliente(),
                p.getTipoAtendimento().name(),
                p.getPeriodoAtendimento().name(),
                p.getStatus().name(),
                p.getSubtotal(),
                p.getDesconto(),
                p.getTaxaEntrega(),
                p.getValorTotal(),
                p.getObservacoes(),
                p.getMotivoCancelamento(),
                p.getDataEntrega(),
                p.getHorarioEntrega() == null ? null : p.getHorarioEntrega().getId(),
                p.getHorarioEntrega() == null ? null : p.getHorarioEntrega().getHorario(),
                p.getCriadoEm(),
                p.getAtualizadoEm(),
                p.getFinalizadoEm(),
                p.getCanceladoEm(),
                itens(p),
                entrega,
                historico == null ? null : historico.stream().map(this::historico).toList(),
                tokenAcompanhamento);
    }

    public PedidoResponse.Resumo paraResumo(Pedido p) {
        return new PedidoResponse.Resumo(
                p.getId(),
                p.getCodigo(),
                p.getCanalVenda().getCodigo(),
                p.getCodigoExterno(),
                p.getNomeCliente(),
                p.getTipoAtendimento().name(),
                p.getPeriodoAtendimento().name(),
                p.getStatus().name(),
                p.getValorTotal(),
                p.getDataEntrega(),
                p.getHorarioEntrega() == null ? null : p.getHorarioEntrega().getHorario(),
                p.getCriadoEm());
    }

    public PedidoResponse.Acompanhamento paraAcompanhamento(Pedido p, List<HistoricoStatusPedido> historico) {
        String primeiroNome = p.getNomeCliente() == null ? null : p.getNomeCliente().trim().split("\\s+")[0];
        return new PedidoResponse.Acompanhamento(
                p.getCodigo(),
                primeiroNome,
                p.getTipoAtendimento().name(),
                p.getStatus().name(),
                p.getValorTotal(),
                p.getDataEntrega(),
                p.getHorarioEntrega() == null ? null : p.getHorarioEntrega().getHorario(),
                itens(p),
                historico.stream()
                        .map(h -> new PedidoResponse.HistoricoStatus(null, h.getStatusNovo().name(), null, null,
                                h.getCriadoEm()))
                        .toList());
    }

    public PedidoResponse.HistoricoAlteracao paraHistoricoAlteracao(HistoricoAlteracaoPedido h) {
        return new PedidoResponse.HistoricoAlteracao(h.getTipoAlteracao().name(), h.getDadosAnteriores(),
                h.getDadosNovos(), h.getMotivo(), h.getCriadoEm());
    }

    private PedidoResponse.HistoricoStatus historico(HistoricoStatusPedido h) {
        return new PedidoResponse.HistoricoStatus(
                h.getStatusAnterior() == null ? null : h.getStatusAnterior().name(),
                h.getStatusNovo().name(),
                h.getOrigemAlteracao().name(),
                h.getObservacao(),
                h.getCriadoEm());
    }

    private List<PedidoResponse.Item> itens(Pedido p) {
        return p.getItens().stream().map(this::item).toList();
    }

    private PedidoResponse.Item item(ItemPedido i) {
        return new PedidoResponse.Item(i.getId(), i.getProdutoId(), i.getNomeProduto(), i.getQuantidade(),
                i.getPrecoUnitario(), i.getDescontoUnitario(), i.getValorTotal(), i.getPromocaoId(),
                i.getObservacoes());
    }
}
