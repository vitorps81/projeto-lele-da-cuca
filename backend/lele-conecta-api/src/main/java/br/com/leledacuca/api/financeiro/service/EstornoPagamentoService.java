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

import br.com.leledacuca.api.financeiro.dto.EstornoPagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.EstornoPagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento.Status;
import br.com.leledacuca.api.financeiro.entity.Pagamento;
import br.com.leledacuca.api.financeiro.mapper.EstornoPagamentoMapper;
import br.com.leledacuca.api.financeiro.repository.EstornoPagamentoRepository;
import br.com.leledacuca.api.financeiro.repository.PagamentoRepository;
import br.com.leledacuca.api.pedido.event.PedidoEvent;
import br.com.leledacuca.api.pedido.service.PedidoService;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.HashUtil;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Estornos parciais ou totais, separados do cancelamento do pedido.
 * AJ06: estornos pendentes também reservam valor (pendentes + confirmados ≤ valor do pagamento).
 * AT-14: idempotentes e com reflexo no caixa quando o pagamento foi em dinheiro.
 * TODO decisão pendente: controlar as reservas também contra o total da obrigação do pedido.
 */
@Service
public class EstornoPagamentoService {

    private static final EnumSet<Status> RESERVAM = EnumSet.of(Status.PENDENTE, Status.CONFIRMADO);

    private final EstornoPagamentoRepository estornoRepository;
    private final PagamentoRepository pagamentoRepository;
    private final EstornoPagamentoMapper estornoMapper;
    private final PagamentoService pagamentoService;
    private final CaixaService caixaService;
    private final PedidoService pedidoService;
    private final SessaoService sessaoService;
    private final ObjectMapper objectMapper;

    public EstornoPagamentoService(EstornoPagamentoRepository estornoRepository,
            PagamentoRepository pagamentoRepository, EstornoPagamentoMapper estornoMapper,
            PagamentoService pagamentoService, CaixaService caixaService, PedidoService pedidoService,
            SessaoService sessaoService, ObjectMapper objectMapper) {
        this.estornoRepository = estornoRepository;
        this.pagamentoRepository = pagamentoRepository;
        this.estornoMapper = estornoMapper;
        this.pagamentoService = pagamentoService;
        this.caixaService = caixaService;
        this.pedidoService = pedidoService;
        this.sessaoService = sessaoService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<EstornoPagamentoResponse> listarDoPagamento(Long pagamentoId) {
        if (!pagamentoRepository.existsById(pagamentoId)) {
            throw RecursoNaoEncontradoException.de("Pagamento", pagamentoId);
        }
        return estornoRepository.findByPagamentoIdOrderBySolicitadoEmAscIdAsc(pagamentoId).stream()
                .map(estornoMapper::paraResponse)
                .toList();
    }

    @Transactional
    public EstornoPagamentoResponse solicitar(Long pagamentoId, EstornoPagamentoRequest dados, UUID chave) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        if (chave == null) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST, "Envie o cabeçalho Idempotency-Key (UUID).");
        }
        estornoRepository.bloquearChaveIdempotencia(chave);
        String hash = HashUtil.sha256Hex("ESTORNO|" + pagamentoId + "|" + json(dados));
        Optional<EstornoPagamento> existente = estornoRepository.findByChaveIdempotencia(chave);
        if (existente.isPresent()) {
            if (!hash.equals(existente.get().getRequisicaoHash())) {
                throw new ConflitoException("Esta chave de idempotência já foi usada com outro conteúdo.");
            }
            return estornoMapper.paraResponse(existente.get());
        }

        Pagamento pagamento = pagamentoService.bloquear(pagamentoId);
        if (!pagamento.getStatus().recebido() || pagamento.getStatus() == Pagamento.Status.ESTORNADO) {
            throw new RegraNegocioException("Só é possível estornar pagamentos confirmados e ainda não estornados totalmente.");
        }
        BigDecimal valor = NormalizacaoUtil.dinheiro(dados.valor());
        BigDecimal reservado = estornoRepository.somarPorPagamento(pagamentoId, RESERVAM);
        BigDecimal disponivel = pagamento.getValor().subtract(reservado);
        if (valor.compareTo(disponivel) > 0) {
            throw new RegraNegocioException("O estorno excede o valor disponível do pagamento (R$ " + disponivel + ").");
        }

        EstornoPagamento estorno = new EstornoPagamento();
        estorno.setPagamentoId(pagamentoId);
        estorno.setUsuarioId(admin.id());
        estorno.setValor(valor);
        estorno.setMotivo(NormalizacaoUtil.textoOuNulo(dados.motivo()));
        estorno.setReferenciaExterna(NormalizacaoUtil.textoOuNulo(dados.referenciaExterna()));
        estorno.setChaveIdempotencia(chave);
        estorno.setRequisicaoHash(hash);
        estorno.setStatus(Status.PENDENTE);
        estorno = estornoRepository.save(estorno);

        if (dados.confirmado() == null || dados.confirmado()) {
            aplicarConfirmacao(estorno, pagamento);
        }
        pedidoService.publicar(pedidoService.carregar(pagamento.getPedidoId()), PedidoEvent.Tipo.PAGAMENTO);
        return estornoMapper.paraResponse(estorno);
    }

    @Transactional
    public EstornoPagamentoResponse confirmar(Long estornoId) {
        sessaoService.exigirAdmin();
        Long pagamentoId = estornoRepository.buscarPagamentoId(estornoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Estorno", estornoId));
        Pagamento pagamento = pagamentoService.bloquear(pagamentoId);
        EstornoPagamento estorno = estornoRepository.buscarComBloqueio(estornoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Estorno", estornoId));
        if (estorno.getStatus() != Status.PENDENTE) {
            throw new RegraNegocioException("Somente estornos pendentes podem ser confirmados.");
        }
        aplicarConfirmacao(estorno, pagamento);
        pedidoService.publicar(pedidoService.carregar(pagamento.getPedidoId()), PedidoEvent.Tipo.PAGAMENTO);
        return estornoMapper.paraResponse(estorno);
    }

    @Transactional
    public EstornoPagamentoResponse cancelar(Long estornoId) {
        sessaoService.exigirAdmin();
        Long pagamentoId = estornoRepository.buscarPagamentoId(estornoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Estorno", estornoId));
        pagamentoService.bloquear(pagamentoId);
        EstornoPagamento estorno = estornoRepository.buscarComBloqueio(estornoId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Estorno", estornoId));
        if (estorno.getStatus() != Status.PENDENTE) {
            throw new RegraNegocioException("Somente estornos pendentes podem ser cancelados.");
        }
        estorno.setStatus(Status.CANCELADO);
        return estornoMapper.paraResponse(estornoRepository.save(estorno));
    }

    /** Confirma o estorno, atualiza a situação do pagamento e lança a saída no caixa (dinheiro). */
    private void aplicarConfirmacao(EstornoPagamento estorno, Pagamento pagamento) {
        OffsetDateTime agora = OffsetDateTime.now();
        estorno.setStatus(Status.CONFIRMADO);
        estorno.setConfirmadoEm(agora);
        estornoRepository.save(estorno);

        BigDecimal totalEstornado = estornoRepository.somarPorPagamento(pagamento.getId(), EnumSet.of(Status.CONFIRMADO));
        pagamento.setStatus(totalEstornado.compareTo(pagamento.getValor()) >= 0
                ? Pagamento.Status.ESTORNADO
                : Pagamento.Status.PARCIALMENTE_ESTORNADO);
        pagamento.setEstornadoEm(agora);
        pagamentoRepository.save(pagamento);

        caixaService.registrarEstorno(estorno, pagamento);
    }

    private String json(Object valor) {
        try {
            return objectMapper.writeValueAsString(valor);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Falha ao serializar estorno", e);
        }
    }
}
