package br.com.leledacuca.api.financeiro.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import br.com.leledacuca.api.financeiro.dto.PagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.PagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;
import br.com.leledacuca.api.financeiro.entity.FormaPagamento;
import br.com.leledacuca.api.financeiro.entity.Pagamento;
import br.com.leledacuca.api.financeiro.entity.Pagamento.Modalidade;
import br.com.leledacuca.api.financeiro.entity.Pagamento.Status;
import br.com.leledacuca.api.financeiro.mapper.PagamentoMapper;
import br.com.leledacuca.api.financeiro.repository.EstornoPagamentoRepository;
import br.com.leledacuca.api.financeiro.repository.PagamentoRepository;
import br.com.leledacuca.api.pedido.entity.Pedido;
import br.com.leledacuca.api.pedido.event.PedidoEvent;
import br.com.leledacuca.api.pedido.service.PedidoService;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.HashUtil;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Pagamentos (divididos, idempotentes). O pedido é bloqueado durante o registro para impedir
 * pagamentos concorrentes acima do total (AT-12), considerando também pendências confirmáveis.
 * Pagamentos que chegam depois do cancelamento são aceitos e geram "reembolso pendente" (AT-13).
 */
@Service
public class PagamentoService {

    private static final EnumSet<Status> RECEBIDOS = EnumSet.of(Status.PAGO, Status.PARCIALMENTE_ESTORNADO,
            Status.ESTORNADO);

    private final PagamentoRepository pagamentoRepository;
    private final EstornoPagamentoRepository estornoRepository;
    private final PagamentoMapper pagamentoMapper;
    private final FormaPagamentoService formaPagamentoService;
    private final CaixaService caixaService;
    private final PedidoService pedidoService;
    private final SessaoService sessaoService;
    private final ObjectMapper objectMapper;

    public PagamentoService(PagamentoRepository pagamentoRepository, EstornoPagamentoRepository estornoRepository,
            PagamentoMapper pagamentoMapper, FormaPagamentoService formaPagamentoService, CaixaService caixaService,
            PedidoService pedidoService, SessaoService sessaoService, ObjectMapper objectMapper) {
        this.pagamentoRepository = pagamentoRepository;
        this.estornoRepository = estornoRepository;
        this.pagamentoMapper = pagamentoMapper;
        this.formaPagamentoService = formaPagamentoService;
        this.caixaService = caixaService;
        this.pedidoService = pedidoService;
        this.sessaoService = sessaoService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public PagamentoResponse.SituacaoPedido situacao(Long pedidoId) {
        return situacao(pedidoService.carregar(pedidoId));
    }

    @Transactional
    public PagamentoResponse registrar(Long pedidoId, PagamentoRequest dados, UUID chave) {
        sessaoService.exigirAdmin();
        if (chave == null) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "Envie o cabeçalho Idempotency-Key (UUID).");
        }
        pagamentoRepository.bloquearChaveIdempotencia(chave);
        String hash = HashUtil.sha256Hex("PAGAMENTO|" + pedidoId + "|" + json(dados));
        Optional<Pagamento> existente = pagamentoRepository.findByChaveIdempotencia(chave);
        if (existente.isPresent()) {
            if (!hash.equals(existente.get().getRequisicaoHash())) {
                throw new ConflitoException("Esta chave de idempotência já foi usada com outro conteúdo.");
            }
            return pagamentoMapper.paraResponse(existente.get());
        }

        Pedido pedido = pedidoService.carregarComBloqueio(pedidoId);
        if (pedido.getStatus() == Pedido.Status.CANCELADO) {
            throw new RegraNegocioException("Pedido cancelado não recebe novos pagamentos.");
        }
        FormaPagamento forma = formaPagamentoService.carregar(dados.formaPagamentoId());
        if (!Boolean.TRUE.equals(forma.getAtivo())) {
            throw new RegraNegocioException("A forma de pagamento " + forma.getNome() + " está desativada.");
        }
        validarModalidade(pedido, forma, dados.modalidade());

        BigDecimal valor = NormalizacaoUtil.dinheiro(dados.valor());
        BigDecimal trocoPara = null;
        BigDecimal valorTroco = null;
        if (dados.trocoPara() != null) {
            if (!Boolean.TRUE.equals(forma.getPermiteTroco())) {
                throw new RegraNegocioException("Troco só é permitido para pagamento em dinheiro.");
            }
            trocoPara = NormalizacaoUtil.dinheiro(dados.trocoPara());
            if (trocoPara.compareTo(valor) < 0) {
                throw new RegraNegocioException("O valor para troco deve ser maior ou igual ao valor pago.");
            }
            valorTroco = trocoPara.subtract(valor);
        }

        // AT-12: recebido líquido + pendências confirmáveis + novo valor não pode passar do total
        BigDecimal comprometido = totalRecebido(pedidoId).subtract(totalEstornado(pedidoId)).add(totalPendente(pedidoId));
        BigDecimal emAberto = pedido.getValorTotal().subtract(comprometido);
        if (valor.compareTo(emAberto) > 0) {
            throw new RegraNegocioException("O valor excede o saldo em aberto do pedido (R$ " + emAberto.max(BigDecimal.ZERO) + ").");
        }

        boolean confirmar = dados.confirmado() == null || dados.confirmado();
        Pagamento pagamento = new Pagamento();
        pagamento.setPedidoId(pedidoId);
        pagamento.setFormaPagamento(forma);
        pagamento.setValor(valor);
        pagamento.setModalidadePagamento(dados.modalidade());
        if (dados.modalidade() == Modalidade.PLATAFORMA) {
            pagamento.setProvedorPagamento(pedido.getCanalVenda().getCodigo());
        } else if (NormalizacaoUtil.textoOuNulo(dados.referenciaExterna()) != null) {
            pagamento.setProvedorPagamento("MANUAL");
        }
        pagamento.setTrocoPara(trocoPara);
        pagamento.setValorTroco(valorTroco);
        pagamento.setReferenciaExterna(NormalizacaoUtil.textoOuNulo(dados.referenciaExterna()));
        pagamento.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
        pagamento.setChaveIdempotencia(chave);
        pagamento.setRequisicaoHash(hash);
        pagamento.setStatus(confirmar ? Status.PAGO : Status.PENDENTE);
        pagamento.setPagoEm(confirmar ? OffsetDateTime.now() : null);
        pagamento = pagamentoRepository.save(pagamento);

        if (confirmar) {
            caixaService.registrarRecebimento(pagamento);
        }
        pedidoService.publicar(pedido, PedidoEvent.Tipo.PAGAMENTO);
        return pagamentoMapper.paraResponse(pagamento);
    }

    /** Confirma um pagamento pendente (inclusive tardio, de pedido já cancelado). */
    @Transactional
    public PagamentoResponse confirmar(Long pagamentoId) {
        sessaoService.exigirAdmin();
        Pagamento pagamento = bloquear(pagamentoId);
        if (pagamento.getStatus() != Status.PENDENTE) {
            throw new RegraNegocioException("Somente pagamentos pendentes podem ser confirmados.");
        }
        pagamento.setStatus(Status.PAGO);
        pagamento.setPagoEm(OffsetDateTime.now());
        pagamentoRepository.save(pagamento);
        caixaService.registrarRecebimento(pagamento);
        pedidoService.publicar(pedidoService.carregar(pagamento.getPedidoId()), PedidoEvent.Tipo.PAGAMENTO);
        return pagamentoMapper.paraResponse(pagamento);
    }

    @Transactional
    public PagamentoResponse cancelar(Long pagamentoId, String motivo) {
        sessaoService.exigirAdmin();
        Pagamento pagamento = bloquear(pagamentoId);
        if (pagamento.getStatus() != Status.PENDENTE) {
            throw new RegraNegocioException("Somente pagamentos pendentes podem ser cancelados. Use estorno para valores recebidos.");
        }
        pagamento.setStatus(Status.CANCELADO);
        String texto = NormalizacaoUtil.textoOuNulo(motivo);
        if (texto != null) {
            pagamento.setObservacoes(pagamento.getObservacoes() == null ? "Cancelado: " + texto
                    : pagamento.getObservacoes() + "\nCancelado: " + texto);
        }
        pagamentoRepository.save(pagamento);
        pedidoService.publicar(pedidoService.carregar(pagamento.getPedidoId()), PedidoEvent.Tipo.PAGAMENTO);
        return pagamentoMapper.paraResponse(pagamento);
    }

    /** Ordem de bloqueio padronizada: pedido primeiro, depois o pagamento. */
    Pagamento bloquear(Long pagamentoId) {
        Long pedidoId = pagamentoRepository.buscarPedidoId(pagamentoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Pagamento", pagamentoId));
        pedidoService.carregarComBloqueio(pedidoId);
        return pagamentoRepository.buscarComBloqueio(pagamentoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Pagamento", pagamentoId));
    }
    
    private PagamentoResponse.SituacaoPedido situacao(Pedido pedido) {
        Long id = pedido.getId();
        BigDecimal recebido = totalRecebido(id);
        BigDecimal estornado = totalEstornado(id);
        BigDecimal pendente = totalPendente(id);
        BigDecimal saldoRecebido = recebido.subtract(estornado);
        String situacao;
        if (pedido.getStatus() == Pedido.Status.CANCELADO) {
            situacao = saldoRecebido.signum() > 0 ? "REEMBOLSO_PENDENTE" : "SEM_COBRANCA";
        } else if (saldoRecebido.compareTo(pedido.getValorTotal()) >= 0) {
            situacao = "PAGO";
        } else if (saldoRecebido.signum() > 0) {
            situacao = "PARCIAL";
        } else {
            situacao = "EM_ABERTO";
        }
        BigDecimal emAberto = pedido.getStatus() == Pedido.Status.CANCELADO
                ? BigDecimal.ZERO.setScale(2)
                : pedido.getValorTotal().subtract(saldoRecebido).max(BigDecimal.ZERO);
        List<PagamentoResponse> pagamentos = pagamentoRepository.listarDoPedido(id).stream()
                .map(pagamentoMapper::paraResponse)
                .toList();
        return new PagamentoResponse.SituacaoPedido(id, pedido.getCodigo(), pedido.getStatus().name(),
                pedido.getValorTotal(), recebido, estornado, pendente, saldoRecebido, emAberto, situacao, pagamentos);
    }

    private void validarModalidade(Pedido pedido, FormaPagamento forma, Modalidade modalidade) {
        if (modalidade == Modalidade.ONLINE) {
            // TODO dependência externa: provedor de pagamento online (ex.: PIX automático) ainda não definido.
            throw new RegraNegocioException("Pagamento online ainda não está disponível.");
        }
        boolean formaPlataforma = FormaPagamento.PLATAFORMA.equals(forma.getCodigo());
        if (pedido.getCanalVenda().plataforma()) {
            if (modalidade != Modalidade.PLATAFORMA || !formaPlataforma) {
                throw new RegraNegocioException("Pedidos do iFood/99Food usam a forma e a modalidade PLATAFORMA.");
            }
        } else if (modalidade == Modalidade.PLATAFORMA || formaPlataforma) {
            throw new RegraNegocioException("O registro PLATAFORMA é exclusivo de pedidos do iFood/99Food.");
        }
    }

    private BigDecimal totalRecebido(Long pedidoId) {
        return pagamentoRepository.somarPorPedido(pedidoId, RECEBIDOS);
    }

    private BigDecimal totalPendente(Long pedidoId) {
        return pagamentoRepository.somarPorPedido(pedidoId, EnumSet.of(Status.PENDENTE));
    }

    private BigDecimal totalEstornado(Long pedidoId) {
        return estornoRepository.somarPorPedido(pedidoId, EnumSet.of(EstornoPagamento.Status.CONFIRMADO));
    }

    private String json(Object valor) {
        try {
            return objectMapper.writeValueAsString(valor);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Falha ao serializar pagamento", e);
        }
    }
}
