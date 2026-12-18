package br.com.leledacuca.api.entrega.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.administracao.service.ConfiguracaoLojaService;
import br.com.leledacuca.api.entrega.dto.TaxaEntregaRequest;
import br.com.leledacuca.api.entrega.dto.TaxaEntregaResponse;
import br.com.leledacuca.api.entrega.entity.TaxaEntrega;
import br.com.leledacuca.api.entrega.mapper.TaxaEntregaMapper;
import br.com.leledacuca.api.entrega.repository.TaxaEntregaRepository;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Taxa de entrega por distância de rota. Regra aprovada: grátis até 4 km; máximo 7,5 km.
 * TODO decisão pendente: as taxas intermediárias (4 km a 7,5 km) ainda não foram aprovadas.
 * Sem faixa cadastrada para a distância, a entrega é recusada (nunca se inventa uma taxa).
 */
@Service
public class TaxaEntregaService {

    private final TaxaEntregaRepository taxaRepository;
    private final TaxaEntregaMapper taxaMapper;
    private final ConfiguracaoLojaService configuracaoLojaService;

    public TaxaEntregaService(TaxaEntregaRepository taxaRepository, TaxaEntregaMapper taxaMapper,
            ConfiguracaoLojaService configuracaoLojaService) {
        this.taxaRepository = taxaRepository;
        this.taxaMapper = taxaMapper;
        this.configuracaoLojaService = configuracaoLojaService;
    }

    @Transactional(readOnly = true)
    public List<TaxaEntregaResponse> listar(boolean somenteAtivas) {
        return taxaRepository.findAllByOrderByDistanciaMinimaKmAsc().stream()
                .filter(t -> !somenteAtivas || Boolean.TRUE.equals(t.getAtivo()))
                .map(taxaMapper::paraResponse)
                .toList();
    }

    @Transactional
    public TaxaEntregaResponse criar(TaxaEntregaRequest dados) {
        TaxaEntrega taxa = new TaxaEntrega();
        aplicar(taxa, dados);
        return taxaMapper.paraResponse(taxaRepository.save(taxa));
    }

    @Transactional
    public TaxaEntregaResponse atualizar(Long id, TaxaEntregaRequest dados) {
        TaxaEntrega taxa = carregar(id);
        aplicar(taxa, dados);
        return taxaMapper.paraResponse(taxaRepository.save(taxa));
    }

    @Transactional
    public TaxaEntregaResponse alterarAtivo(Long id, boolean ativo) {
        TaxaEntrega taxa = carregar(id);
        if (ativo) {
            validarFaixa(taxa.getDistanciaMinimaKm(), taxa.getDistanciaMaximaKm(), id);
        }
        taxa.setAtivo(ativo);
        return taxaMapper.paraResponse(taxaRepository.save(taxa));
    }

    /** Calcula a taxa para a distância. Fora da área ou sem faixa aprovada: RegraNegocioException. */
    @Transactional(readOnly = true)
    public TaxaEntregaResponse.Calculo calcular(BigDecimal distanciaKm) {
        if (distanciaKm == null || distanciaKm.signum() < 0) {
            throw new RegraNegocioException("Informe a distância de entrega.");
        }
        BigDecimal distancia = NormalizacaoUtil.distancia(distanciaKm);
        ConfiguracaoLoja config = configuracaoLojaService.carregar();
        if (distancia.compareTo(config.getDistanciaMaximaEntregaKm()) > 0) {
            throw new RegraNegocioException("Endereço fora da área de entrega (máximo de "
                    + config.getDistanciaMaximaEntregaKm().stripTrailingZeros().toPlainString() + " km).");
        }
        if (distancia.compareTo(config.getDistanciaEntregaGratisKm()) <= 0) {
            return new TaxaEntregaResponse.Calculo(distancia, BigDecimal.ZERO.setScale(2), true);
        }
        TaxaEntrega faixa = taxaRepository.buscarFaixas(distancia).stream().findFirst()
                .orElseThrow(() -> new RegraNegocioException(
                        "Ainda não há taxa de entrega definida para " + distancia.stripTrailingZeros().toPlainString()
                                + " km. Escolha retirada ou fale com a loja."));
        BigDecimal valor = NormalizacaoUtil.dinheiro(faixa.getValorTaxa());
        return new TaxaEntregaResponse.Calculo(distancia, valor, valor.signum() == 0);
    }

    private TaxaEntrega carregar(Long id) {
        return taxaRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Taxa de entrega", id));
    }

    private void aplicar(TaxaEntrega taxa, TaxaEntregaRequest dados) {
        BigDecimal minima = NormalizacaoUtil.distancia(dados.distanciaMinimaKm());
        BigDecimal maxima = NormalizacaoUtil.distancia(dados.distanciaMaximaKm());
        boolean ativo = dados.ativo() == null || dados.ativo();
        if (maxima.compareTo(minima) <= 0) {
            throw new RegraNegocioException("A distância máxima da faixa deve ser maior que a mínima.");
        }
        if (ativo) {
            validarFaixa(minima, maxima, taxa.getId());
        }
        taxa.setDistanciaMinimaKm(minima);
        taxa.setDistanciaMaximaKm(maxima);
        taxa.setValorTaxa(NormalizacaoUtil.dinheiro(dados.valorTaxa()));
        taxa.setAtivo(ativo);
    }

    /** AT-11: a faixa respeita a distância máxima da loja e não se sobrepõe a outra faixa ativa. */
    private void validarFaixa(BigDecimal minima, BigDecimal maxima, Long id) {
        ConfiguracaoLoja config = configuracaoLojaService.carregar();
        if (maxima.compareTo(config.getDistanciaMaximaEntregaKm()) > 0) {
            throw new RegraNegocioException("A faixa ultrapassa a distância máxima de entrega da loja ("
                    + config.getDistanciaMaximaEntregaKm().stripTrailingZeros().toPlainString() + " km).");
        }
        if (taxaRepository.existeSobreposicao(minima, maxima, id)) {
            throw new ConflitoException("A faixa se sobrepõe a outra faixa de taxa ativa.");
        }
    }
}
