package br.com.leledacuca.api.administracao.service;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaRequest;
import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaResponse;
import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.administracao.mapper.ConfiguracaoLojaMapper;
import br.com.leledacuca.api.administracao.repository.ConfiguracaoLojaRepository;
import br.com.leledacuca.api.entrega.repository.TaxaEntregaRepository;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/** Configuração única da loja (id = 1, criada pela migração V015). */
@Service
public class ConfiguracaoLojaService {

    private final ConfiguracaoLojaRepository configuracaoRepository;
    private final ConfiguracaoLojaMapper configuracaoMapper;
    private final TaxaEntregaRepository taxaEntregaRepository;
    private final CanalVendaService canalVendaService;
    private final HorarioFuncionamentoService horarioFuncionamentoService;

    public ConfiguracaoLojaService(ConfiguracaoLojaRepository configuracaoRepository,
            ConfiguracaoLojaMapper configuracaoMapper, TaxaEntregaRepository taxaEntregaRepository,
            CanalVendaService canalVendaService, HorarioFuncionamentoService horarioFuncionamentoService) {
        this.configuracaoRepository = configuracaoRepository;
        this.configuracaoMapper = configuracaoMapper;
        this.taxaEntregaRepository = taxaEntregaRepository;
        this.canalVendaService = canalVendaService;
        this.horarioFuncionamentoService = horarioFuncionamentoService;
    }

    @Transactional(readOnly = true)
    public ConfiguracaoLojaResponse obter() {
        return configuracaoMapper.paraResponse(carregar());
    }

    @Transactional(readOnly = true)
    public ConfiguracaoLojaResponse.Publica publica() {
        ConfiguracaoLoja config = carregar();
        boolean pedidosWebAtivos = canalVendaService.webAceitandoPedidos();

        HorarioFuncionamentoResponse.Situacao situacao =
                horarioFuncionamentoService.situacaoAtual(config.getMensagemLojaFechada());

        if (!pedidosWebAtivos) {
            situacao = new HorarioFuncionamentoResponse.Situacao(
                    situacao.data(),
                    situacao.abertaAgora(),
                    situacao.periodoAtual(),
                    false,
                    null,
                    "Pedidos pelo site temporariamente indisponíveis.",
                    situacao.janelasHoje());
        }

        return configuracaoMapper.paraPublica(config, pedidosWebAtivos, situacao);
    }

    @Transactional
    public ConfiguracaoLojaResponse atualizar(ConfiguracaoLojaRequest dados) {
        validar(dados);
        ConfiguracaoLoja config = carregar();
        configuracaoMapper.copiar(dados, config);
        return configuracaoMapper.paraResponse(configuracaoRepository.save(config));
    }

    /** Entidade para outros módulos (pedidos, entregas). */
    @Transactional(readOnly = true)
    public ConfiguracaoLoja carregar() {
        return configuracaoRepository.findById(ConfiguracaoLoja.ID_UNICO)
                .orElseThrow(() -> new IllegalStateException("configuracoes_loja (id=1) não encontrada. Rode as migrações."));
    }

    private void validar(ConfiguracaoLojaRequest d) {
        if (!d.aceitaEntregas() && !d.aceitaRetiradas() && !d.aceitaConsumoLocal()) {
            throw new RegraNegocioException("Mantenha pelo menos uma modalidade de atendimento ativa.");
        }
        String cnpj = NormalizacaoUtil.somenteDigitos(d.cnpj());
        if (cnpj != null && cnpj.length() != 14) {
            throw new RegraNegocioException("O CNPJ deve ter 14 dígitos.");
        }
        String cep = NormalizacaoUtil.somenteDigitos(d.cep());
        if (cep != null && cep.length() != 8) {
            throw new RegraNegocioException("O CEP deve ter 8 dígitos.");
        }
        for (String telefone : new String[] { d.telefone(), d.whatsapp() }) {
            String digitos = NormalizacaoUtil.somenteDigitos(telefone);
            if (digitos != null && !NormalizacaoUtil.telefoneValido(digitos)) {
                throw new RegraNegocioException("Informe telefones válidos com DDD.");
            }
        }
        String uf = NormalizacaoUtil.uf(d.estado());
        if (uf != null && !uf.matches("[A-Z]{2}")) {
            throw new RegraNegocioException("Informe a UF com 2 letras.");
        }
        if (d.distanciaMaximaEntregaKm().compareTo(d.distanciaEntregaGratisKm()) < 0) {
            throw new RegraNegocioException("A distância máxima deve ser maior ou igual à distância de entrega grátis.");
        }
        // AT-11: limites da loja e faixas de taxa são validados em conjunto
        BigDecimal maiorFaixa = taxaEntregaRepository.maiorDistanciaMaximaAtiva();
        if (maiorFaixa != null && maiorFaixa.compareTo(d.distanciaMaximaEntregaKm()) > 0) {
            throw new RegraNegocioException("Existe faixa de taxa ativa até " + maiorFaixa
                    + " km, acima da nova distância máxima. Ajuste as faixas primeiro.");
        }
    }
}
