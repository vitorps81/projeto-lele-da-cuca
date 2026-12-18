package br.com.leledacuca.api.financeiro.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.entity.CanalVenda;
import br.com.leledacuca.api.administracao.service.CanalVendaService;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.financeiro.dto.RepassePlataformaRequest;
import br.com.leledacuca.api.financeiro.dto.RepassePlataformaResponse;
import br.com.leledacuca.api.financeiro.entity.RepassePlataforma;
import br.com.leledacuca.api.financeiro.entity.RepassePlataforma.Status;
import br.com.leledacuca.api.financeiro.mapper.RepassePlataformaMapper;
import br.com.leledacuca.api.financeiro.repository.RepassePlataformaRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Repasses agregados das plataformas (AT-16): registrados por período, sem associação a pedidos.
 * Repasse ≠ venda ≠ lucro: o valor líquido é o que a plataforma deposita.
 * TODO decisão pendente: conciliação automática de repasses com os pedidos da plataforma.
 */
@Service
public class RepassePlataformaService {

    private final RepassePlataformaRepository repasseRepository;
    private final RepassePlataformaMapper repasseMapper;
    private final CanalVendaService canalVendaService;
    private final AppProperties propriedades;

    public RepassePlataformaService(RepassePlataformaRepository repasseRepository,
            RepassePlataformaMapper repasseMapper, CanalVendaService canalVendaService, AppProperties propriedades) {
        this.repasseRepository = repasseRepository;
        this.repasseMapper = repasseMapper;
        this.canalVendaService = canalVendaService;
        this.propriedades = propriedades;
    }

    @Transactional(readOnly = true)
    public List<RepassePlataformaResponse> listar(String canal, LocalDate inicio, LocalDate fim) {
        LocalDate ate = fim != null ? fim : propriedades.hoje();
        LocalDate de = inicio != null ? inicio : ate.minusDays(90);
        String codigo = canal == null ? "" : canal.trim().toUpperCase(Locale.ROOT);
        return repasseRepository.pesquisar(codigo, de, ate).stream().map(repasseMapper::paraResponse).toList();
    }

    @Transactional
    public RepassePlataformaResponse criar(RepassePlataformaRequest dados) {
        RepassePlataforma repasse = new RepassePlataforma();
        repasse.setStatus(Status.PREVISTO);
        aplicar(repasse, dados);
        return repasseMapper.paraResponse(repasseRepository.save(repasse));
    }

    @Transactional
    public RepassePlataformaResponse atualizar(Long id, RepassePlataformaRequest dados) {
        RepassePlataforma repasse = carregar(id);
        if (repasse.getStatus() == Status.RECEBIDO || repasse.getStatus() == Status.CANCELADO) {
            throw new RegraNegocioException("Repasses recebidos ou cancelados não podem ser alterados.");
        }
        aplicar(repasse, dados);
        return repasseMapper.paraResponse(repasseRepository.save(repasse));
    }

    @Transactional
    public RepassePlataformaResponse alterarStatus(Long id, Status status) {
        RepassePlataforma repasse = carregar(id);
        if (repasse.getStatus() == Status.RECEBIDO || repasse.getStatus() == Status.CANCELADO) {
            throw new RegraNegocioException("O repasse já foi finalizado como " + repasse.getStatus() + ".");
        }
        repasse.setStatus(status);
        repasse.setRecebidoEm(status == Status.RECEBIDO ? OffsetDateTime.now() : null);
        return repasseMapper.paraResponse(repasseRepository.save(repasse));
    }

    private RepassePlataforma carregar(Long id) {
        return repasseRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Repasse", id));
    }

    private void aplicar(RepassePlataforma repasse, RepassePlataformaRequest dados) {
        CanalVenda canal = canalVendaService.carregarPorCodigo(dados.canal().trim().toUpperCase(Locale.ROOT));
        if (!canal.plataforma()) {
            throw new RegraNegocioException("Repasses existem apenas para canais de plataforma (iFood/99Food).");
        }
        if (dados.periodoFim().isBefore(dados.periodoInicio())) {
            throw new RegraNegocioException("O fim do período deve ser igual ou posterior ao início.");
        }
        BigDecimal bruto = NormalizacaoUtil.dinheiro(dados.valorBruto());
        BigDecimal taxas = NormalizacaoUtil.dinheiro(dados.valorTaxas());
        BigDecimal ajustes = NormalizacaoUtil.dinheiro(dados.valorAjustes() == null ? BigDecimal.ZERO : dados.valorAjustes());
        BigDecimal liquido = bruto.subtract(taxas).add(ajustes);
        if (liquido.signum() < 0) {
            throw new RegraNegocioException("O valor líquido do repasse não pode ser negativo.");
        }
        repasse.setCanalVenda(canal);
        repasse.setReferenciaExterna(NormalizacaoUtil.textoOuNulo(dados.referenciaExterna()));
        repasse.setPeriodoInicio(dados.periodoInicio());
        repasse.setPeriodoFim(dados.periodoFim());
        repasse.setValorBruto(bruto);
        repasse.setValorTaxas(taxas);
        repasse.setValorAjustes(ajustes);
        repasse.setValorLiquido(liquido);
        repasse.setDataPrevista(dados.dataPrevista());
        repasse.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
    }
}
