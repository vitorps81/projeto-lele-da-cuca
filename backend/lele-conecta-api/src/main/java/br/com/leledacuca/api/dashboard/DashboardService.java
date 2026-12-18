package br.com.leledacuca.api.dashboard;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.administracao.service.CanalVendaService;
import br.com.leledacuca.api.administracao.service.ConfiguracaoLojaService;
import br.com.leledacuca.api.administracao.service.HorarioFuncionamentoService;
import br.com.leledacuca.api.cardapio.service.PromocaoService;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.entrega.service.HorarioEntregaService;
import br.com.leledacuca.api.financeiro.service.CaixaService;

@Service
public class DashboardService {

    private final DashboardRepository dashboardRepository;
    private final ConfiguracaoLojaService configuracaoLojaService;
    private final HorarioFuncionamentoService horarioFuncionamentoService;
    private final CanalVendaService canalVendaService;
    private final HorarioEntregaService horarioEntregaService;
    private final CaixaService caixaService;
    private final PromocaoService promocaoService;
    private final AppProperties propriedades;

    public DashboardService(DashboardRepository dashboardRepository, ConfiguracaoLojaService configuracaoLojaService,
            HorarioFuncionamentoService horarioFuncionamentoService, CanalVendaService canalVendaService,
            HorarioEntregaService horarioEntregaService, CaixaService caixaService, PromocaoService promocaoService,
            AppProperties propriedades) {
        this.dashboardRepository = dashboardRepository;
        this.configuracaoLojaService = configuracaoLojaService;
        this.horarioFuncionamentoService = horarioFuncionamentoService;
        this.canalVendaService = canalVendaService;
        this.horarioEntregaService = horarioEntregaService;
        this.caixaService = caixaService;
        this.promocaoService = promocaoService;
        this.propriedades = propriedades;
    }

    @Transactional(readOnly = true)
    public DashboardResponse gerar(LocalDate dataInformada) {
        LocalDate hoje = propriedades.hoje();
        LocalDate data = dataInformada != null ? dataInformada : hoje;
        String fuso = propriedades.fusoHorario();
        ConfiguracaoLoja config = configuracaoLojaService.carregar();

        List<DashboardResponse.RecebimentoForma> porForma = dashboardRepository.recebimentosPorForma(data, fuso);
        BigDecimal totalRecebido = porForma.stream().map(DashboardResponse.RecebimentoForma::valor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DashboardResponse(
                data,
                horarioFuncionamentoService.situacaoAtual(config.getMensagemLojaFechada()),
                canalVendaService.webAceitandoPedidos(),
                dashboardRepository.indicadores(data, fuso),
                dashboardRepository.vendasPorCanal(data, fuso),
                dashboardRepository.pedidosRecentes(data, fuso, 8),
                horarioEntregaService.disponibilidade(data, null, false),
                new DashboardResponse.Recebimentos(porForma, totalRecebido,
                        dashboardRepository.estornosConfirmados(data, fuso)),
                data.equals(hoje) ? caixaService.atual().orElse(null) : null,
                promocaoService.marmitaVigenteHoje().orElse(null));
    }
}
