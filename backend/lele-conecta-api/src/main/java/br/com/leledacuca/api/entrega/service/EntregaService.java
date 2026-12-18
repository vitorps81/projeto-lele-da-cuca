package br.com.leledacuca.api.entrega.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.entrega.dto.EntregaResponse;
import br.com.leledacuca.api.entrega.entity.Entrega;
import br.com.leledacuca.api.entrega.mapper.EntregaMapper;
import br.com.leledacuca.api.entrega.repository.EntregaRepository;
import br.com.leledacuca.api.pedido.dto.PedidoResponse;
import br.com.leledacuca.api.pedido.entity.Pedido;
import br.com.leledacuca.api.pedido.service.PedidoService;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;

@Service
public class EntregaService {

    private final EntregaRepository entregaRepository;
    private final EntregaMapper entregaMapper;
    private final PedidoService pedidoService;

    public EntregaService(EntregaRepository entregaRepository, EntregaMapper entregaMapper,
            PedidoService pedidoService) {
        this.entregaRepository = entregaRepository;
        this.entregaMapper = entregaMapper;
        this.pedidoService = pedidoService;
    }

    @Transactional(readOnly = true)
    public List<EntregaResponse.Painel> painel(LocalDate data) {
        return entregaRepository.listarComPedido(data).stream()
                .map(linha -> {
                    Entrega entrega = (Entrega) linha[0];
                    Pedido pedido = (Pedido) linha[1];
                    return new EntregaResponse.Painel(
                            pedido.getCodigo(),
                            pedido.getCanalVenda().getCodigo(),
                            pedido.getStatus().name(),
                            pedido.getDataEntrega(),
                            pedido.getHorarioEntrega() == null
                                    ? null : pedido.getHorarioEntrega().getHorario(),
                            pedido.getPeriodoAtendimento().name(),
                            pedido.getValorTotal(),
                            entregaMapper.paraResponse(entrega));
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public EntregaResponse obterPorPedido(Long pedidoId) {
        return entregaRepository.findByPedidoId(pedidoId)
                .map(entregaMapper::paraResponse)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Entrega do pedido", pedidoId));
    }

    public PedidoResponse registrarSaida(Long pedidoId, String observacao) {
        return pedidoService.alterarStatusEntrega(
                pedidoId, Pedido.Status.SAIU_PARA_ENTREGA, observacao);
    }

    public PedidoResponse registrarEntregue(Long pedidoId, String observacao) {
        return pedidoService.alterarStatusEntrega(
                pedidoId, Pedido.Status.CONCLUIDO, observacao);
    }

    public PedidoResponse registrarNaoRealizada(Long pedidoId, String observacao) {
        return pedidoService.alterarStatusEntrega(
                pedidoId, Pedido.Status.ENTREGA_NAO_REALIZADA, observacao);
    }

    public PedidoResponse registrarNovaTentativa(Long pedidoId, String observacao) {
        return pedidoService.registrarNovaTentativa(pedidoId, observacao);
    }
}
