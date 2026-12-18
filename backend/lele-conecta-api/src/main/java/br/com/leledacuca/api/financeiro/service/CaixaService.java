package br.com.leledacuca.api.financeiro.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.financeiro.dto.CaixaRequest;
import br.com.leledacuca.api.financeiro.dto.CaixaResponse;
import br.com.leledacuca.api.financeiro.entity.Caixa;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;
import br.com.leledacuca.api.financeiro.entity.FormaPagamento;
import br.com.leledacuca.api.financeiro.entity.MovimentacaoCaixa;
import br.com.leledacuca.api.financeiro.entity.MovimentacaoCaixa.Tipo;
import br.com.leledacuca.api.financeiro.entity.Pagamento;
import br.com.leledacuca.api.financeiro.mapper.CaixaMapper;
import br.com.leledacuca.api.financeiro.repository.CaixaRepository;
import br.com.leledacuca.api.financeiro.repository.MovimentacaoCaixaRepository;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Caixa físico (dinheiro em espécie) por data/período. Um caixa aberto por vez (AT-15).
 * Movimentos: recebimentos e estornos em dinheiro (automáticos), suprimentos e sangrias (manuais).
 * TODO decisão pendente: regularização de caixa já fechado (lançamentos após o fechamento).
 */
@Service
public class CaixaService {

    private final CaixaRepository caixaRepository;
    private final MovimentacaoCaixaRepository movimentacaoRepository;
    private final CaixaMapper caixaMapper;
    private final SessaoService sessaoService;
    private final AppProperties propriedades;

    public CaixaService(CaixaRepository caixaRepository, MovimentacaoCaixaRepository movimentacaoRepository,
            CaixaMapper caixaMapper, SessaoService sessaoService, AppProperties propriedades) {
        this.caixaRepository = caixaRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.caixaMapper = caixaMapper;
        this.sessaoService = sessaoService;
        this.propriedades = propriedades;
    }

    @Transactional
    public CaixaResponse abrir(CaixaRequest dados) {
        Long usuarioId = sessaoService.exigirAdmin().id();
        LocalDate data = dados.dataReferencia() != null ? dados.dataReferencia() : propriedades.hoje();
        if (caixaRepository.findFirstByStatus(Caixa.Status.ABERTO).isPresent()) {
            throw new ConflitoException("Já existe um caixa aberto. Feche-o antes de abrir outro.");
        }
        if (caixaRepository.existsByDataReferenciaAndPeriodo(data, dados.periodo())) {
            throw new ConflitoException("Já existe caixa para " + data + " (" + dados.periodo() + ").");
        }
        Caixa caixa = new Caixa();
        caixa.setUsuarioId(usuarioId);
        caixa.setDataReferencia(data);
        caixa.setPeriodo(dados.periodo());
        caixa.setSaldoInicial(NormalizacaoUtil.dinheiro(dados.saldoInicial()));
        caixa.setStatus(Caixa.Status.ABERTO);
        caixa.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
        return detalhe(caixaRepository.save(caixa));
    }

    @Transactional(readOnly = true)
    public Optional<CaixaResponse> atual() {
        return caixaRepository.findFirstByStatus(Caixa.Status.ABERTO).map(this::detalhe);
    }

    @Transactional(readOnly = true)
    public CaixaResponse obter(Long id) {
        return detalhe(caixaRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Caixa", id)));
    }

    @Transactional(readOnly = true)
    public PaginaResponse<CaixaResponse> listar(Pageable pageable) {
        return PaginaResponse.de(caixaRepository.findAllByOrderByDataReferenciaDescAbertoEmDesc(pageable),
                caixa -> caixaMapper.paraResponse(caixa, totais(caixa.getId()), null));
    }

    @Transactional
    public CaixaResponse suprimento(CaixaRequest.Movimento dados) {
        sessaoService.exigirAdmin();
        Caixa caixa = abertoComBloqueio();
        lancar(caixa, Tipo.SUPRIMENTO, dados.valor(), dados.descricao(), null, null);
        return detalhe(caixa);
    }

    @Transactional
    public CaixaResponse sangria(CaixaRequest.Movimento dados) {
        sessaoService.exigirAdmin();
        Caixa caixa = abertoComBloqueio();
        if (saldoCalculado(caixa).compareTo(dados.valor()) < 0) {
            throw new RegraNegocioException("Saldo insuficiente no caixa para esta sangria.");
        }
        lancar(caixa, Tipo.SANGRIA, dados.valor(), dados.descricao(), null, null);
        return detalhe(caixa);
    }

    /** Fechamento: saldo esperado (calculado) x saldo informado (contado), com a diferença registrada. */
    @Transactional
    public CaixaResponse fechar(CaixaRequest.Fechamento dados) {
        sessaoService.exigirAdmin();
        Caixa caixa = abertoComBloqueio();
        BigDecimal esperado = saldoCalculado(caixa);
        BigDecimal informado = NormalizacaoUtil.dinheiro(dados.saldoInformado());
        caixa.setSaldoEsperado(esperado);
        caixa.setSaldoInformado(informado);
        caixa.setDiferenca(informado.subtract(esperado));
        caixa.setStatus(Caixa.Status.FECHADO);
        caixa.setFechadoEm(OffsetDateTime.now());
        String observacoes = NormalizacaoUtil.textoOuNulo(dados.observacoes());
        if (observacoes != null) {
            caixa.setObservacoes(caixa.getObservacoes() == null ? observacoes
                    : caixa.getObservacoes() + "\n" + observacoes);
        }
        return detalhe(caixaRepository.save(caixa));
    }

    /** Chamado pelo PagamentoService: recebimento em dinheiro entra no caixa aberto. */
    @Transactional
    public void registrarRecebimento(Pagamento pagamento) {
        if (!FormaPagamento.DINHEIRO.equals(pagamento.getFormaPagamento().getCodigo())) {
            return;
        }
        Caixa caixa = abertoComBloqueio();
        lancar(caixa, Tipo.RECEBIMENTO, pagamento.getValor(), "Pagamento do pedido #" + pagamento.getPedidoId(),
                pagamento.getId(), null);
    }

    /** Chamado pelo EstornoPagamentoService: devolução em dinheiro sai do caixa aberto (AT-14). */
    @Transactional
    public void registrarEstorno(EstornoPagamento estorno, Pagamento pagamento) {
        if (!FormaPagamento.DINHEIRO.equals(pagamento.getFormaPagamento().getCodigo())) {
            return;
        }
        Caixa caixa = abertoComBloqueio();
        if (saldoCalculado(caixa).compareTo(estorno.getValor()) < 0) {
            throw new RegraNegocioException("Saldo insuficiente no caixa para devolver este valor em dinheiro.");
        }
        lancar(caixa, Tipo.ESTORNO, estorno.getValor(), "Estorno do pagamento #" + pagamento.getId(), null,
                estorno.getId());
    }

    private Caixa abertoComBloqueio() {
        return caixaRepository.buscarAbertoComBloqueio()
                .orElseThrow(() -> new RegraNegocioException("Nenhum caixa aberto. Abra o caixa para movimentar dinheiro."));
    }

    private void lancar(Caixa caixa, Tipo tipo, BigDecimal valor, String descricao, Long pagamentoId, Long estornoId) {
        MovimentacaoCaixa movimento = new MovimentacaoCaixa();
        movimento.setCaixaId(caixa.getId());
        movimento.setTipoMovimentacao(tipo);
        movimento.setValor(NormalizacaoUtil.dinheiro(valor));
        movimento.setDescricao(NormalizacaoUtil.textoOuNulo(descricao));
        movimento.setPagamentoId(pagamentoId);
        movimento.setEstornoPagamentoId(estornoId);
        movimentacaoRepository.save(movimento);
    }

    private BigDecimal saldoCalculado(Caixa caixa) {
        BigDecimal[] t = totais(caixa.getId());
        return caixa.getSaldoInicial().add(t[0]).add(t[1]).subtract(t[2]).subtract(t[3]);
    }

    private BigDecimal[] totais(Long caixaId) {
        return new BigDecimal[] {
                movimentacaoRepository.somar(caixaId, Tipo.RECEBIMENTO),
                movimentacaoRepository.somar(caixaId, Tipo.SUPRIMENTO),
                movimentacaoRepository.somar(caixaId, Tipo.SANGRIA),
                movimentacaoRepository.somar(caixaId, Tipo.ESTORNO) };
    }

    private CaixaResponse detalhe(Caixa caixa) {
        return caixaMapper.paraResponse(caixa, totais(caixa.getId()),
                movimentacaoRepository.findByCaixaIdOrderByCriadoEmAscIdAsc(caixa.getId()));
    }
}
