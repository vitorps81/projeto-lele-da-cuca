package br.com.leledacuca.api.entrega.service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.administracao.service.ConfiguracaoLojaService;
import br.com.leledacuca.api.administracao.service.HorarioFuncionamentoService;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.entrega.dto.HorarioEntregaRequest;
import br.com.leledacuca.api.entrega.dto.HorarioEntregaResponse;
import br.com.leledacuca.api.entrega.entity.ExcecaoHorarioEntrega;
import br.com.leledacuca.api.entrega.entity.HorarioEntrega;
import br.com.leledacuca.api.entrega.mapper.HorarioEntregaMapper;
import br.com.leledacuca.api.entrega.repository.ExcecaoHorarioEntregaRepository;
import br.com.leledacuca.api.entrega.repository.HorarioEntregaRepository;
import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.administracao.service.CanalVendaService;

/**
 * Faixas de entrega própria e capacidade compartilhada entre LOJ e WEB (5 por faixa/data).
 * Antecedência mínima de 30 minutos, somente no mesmo dia. A reserva usa bloqueio da faixa (AT-10).
 */
@Service
public class HorarioEntregaService {

    private final HorarioEntregaRepository horarioRepository;
    private final ExcecaoHorarioEntregaRepository excecaoRepository;
    private final HorarioEntregaMapper horarioMapper;
    private final ConfiguracaoLojaService configuracaoLojaService;
    private final HorarioFuncionamentoService horarioFuncionamentoService;
    private final AppProperties propriedades;
    private final CanalVendaService canalVendaService;

    public HorarioEntregaService(HorarioEntregaRepository horarioRepository,
            ExcecaoHorarioEntregaRepository excecaoRepository, HorarioEntregaMapper horarioMapper,
            ConfiguracaoLojaService configuracaoLojaService,
            HorarioFuncionamentoService horarioFuncionamentoService,
            AppProperties propriedades, CanalVendaService canalVendaService) {
        this.horarioRepository = horarioRepository;
        this.excecaoRepository = excecaoRepository;
        this.horarioMapper = horarioMapper;
        this.configuracaoLojaService = configuracaoLojaService;
        this.horarioFuncionamentoService = horarioFuncionamentoService;
        this.propriedades = propriedades;
        this.canalVendaService = canalVendaService;
    }

    // ------------------------------------------------------------ Cadastro de faixas

    @Transactional(readOnly = true)
    public List<HorarioEntregaResponse> listar() {
        return horarioRepository.findAllByOrderByPeriodoAscHorarioAsc().stream().map(horarioMapper::paraResponse).toList();
    }

    @Transactional
    public HorarioEntregaResponse criar(HorarioEntregaRequest dados) {
        String codigo = dados.codigo().trim().toUpperCase();
        if (horarioRepository.existsByCodigo(codigo)) {
            throw new ConflitoException("Já existe uma faixa com este código.");
        }
        HorarioEntrega horario = new HorarioEntrega();
        horario.setCodigo(codigo);
        aplicar(horario, dados);
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    @Transactional
    public HorarioEntregaResponse atualizar(Long id, HorarioEntregaRequest dados) {
        HorarioEntrega horario = carregar(id);
        String codigo = dados.codigo().trim().toUpperCase();
        if (!codigo.equals(horario.getCodigo()) && horarioRepository.existsByCodigo(codigo)) {
            throw new ConflitoException("Já existe uma faixa com este código.");
        }
        horario.setCodigo(codigo);
        aplicar(horario, dados);
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    @Transactional
    public HorarioEntregaResponse alterarAtivo(Long id, boolean ativo) {
        HorarioEntrega horario = carregar(id);
        horario.setAtivo(ativo);
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    // ------------------------------------------------------------ Disponibilidade

    /**
     * Disponibilidade das faixas numa data.
     * @param regrasCliente aplica as regras do checkout (mesmo dia, antecedência, loja aberta, entregas ativas)
     */
    @Transactional(readOnly = true)
    public List<HorarioEntregaResponse.Disponibilidade> disponibilidade(LocalDate data, Periodo periodo,
            boolean regrasCliente) {
        ConfiguracaoLoja config = configuracaoLojaService.carregar();
        ZonedDateTime agora = propriedades.agora();
        Map<Long, Long> ocupacao = new HashMap<>();
        for (Object[] linha : horarioRepository.ocupacaoDaData(data)) {
            ocupacao.put(((Number) linha[0]).longValue(), ((Number) linha[1]).longValue());
        }
        Map<Long, ExcecaoHorarioEntrega> excecoes = new HashMap<>();
        excecaoRepository.findByDataAndAtivoTrue(data).forEach(e -> excecoes.put(e.getHorarioEntregaId(), e));

        List<HorarioEntregaResponse.Disponibilidade> resultado = new ArrayList<>();
        for (HorarioEntrega h : horarioRepository.findAllByOrderByPeriodoAscHorarioAsc()) {
            if (periodo != null && h.getPeriodo() != periodo) {
                continue;
            }
            int capacidade = capacidadeEfetiva(h, Optional.ofNullable(excecoes.get(h.getId())));
            long ocupadas = ocupacao.getOrDefault(h.getId(), 0L);
            long vagas = Math.max(0, capacidade - ocupadas);
            String motivo = motivoIndisponivel(h, data, capacidade, vagas, regrasCliente, config, agora);
            resultado.add(new HorarioEntregaResponse.Disponibilidade(h.getId(), h.getCodigo(), data, h.getHorario(),
                    h.getPeriodo().name(), capacidade, ocupadas, vagas, motivo == null, motivo));
        }
        return resultado;
    }

    /**
     * Reserva uma vaga na faixa dentro da transação do pedido: bloqueia a linha da faixa,
     * confere período, antecedência e capacidade. Lança ConflitoException se estiver lotada.
     */
    @Transactional
    public HorarioEntrega reservarVaga(Long horarioId, LocalDate data, Periodo periodo, boolean validarAntecedencia) {
        HorarioEntrega horario = horarioRepository.buscarComBloqueio(horarioId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Faixa de entrega", horarioId));
        validarVaga(horario, data, periodo, validarAntecedencia);
        return horario;
    }

    /**
     * Reagendamento atômico (AT-10): bloqueia as faixas sempre na mesma ordem (menor id primeiro)
     * para evitar deadlock, depois valida a nova faixa.
     */
    @Transactional
    public HorarioEntrega reservarReagendamento(Long faixaAtualId, Long novaFaixaId, LocalDate data, Periodo periodo,
            boolean validarAntecedencia) {
        Long[] ids = { faixaAtualId, novaFaixaId };
        Arrays.sort(ids);
        HorarioEntrega nova = null;
        for (Long id : ids) {
            HorarioEntrega h = horarioRepository.buscarComBloqueio(id)
                    .orElseThrow(() -> RecursoNaoEncontradoException.de("Faixa de entrega", id));
            if (h.getId().equals(novaFaixaId)) {
                nova = h;
            }
        }
        validarVaga(nova, data, periodo, validarAntecedencia);
        return nova;
    }

    public HorarioEntrega carregar(Long id) {
        return horarioRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Faixa de entrega", id));
    }

    // ------------------------------------------------------------ Auxiliares

    private void validarVaga(HorarioEntrega horario, LocalDate data, Periodo periodo,
            boolean validarAntecedencia) {
        if (horario.getPeriodo() != periodo) {
            throw new RegraNegocioException("A faixa " + horario.getHorario()
                    + " não pertence ao período " + periodo + ".");
        }

        var janela = horarioFuncionamentoService.janelaEfetiva(data, periodo)
                .orElseThrow(() -> new RegraNegocioException("Loja fechada neste período."));

        if (!janela.abertaEm(horario.getHorario())) {
            throw new RegraNegocioException("A faixa está fora do horário de funcionamento da loja.");
        }

        int capacidade = capacidadeEfetiva(horario,
                excecaoRepository.findByHorarioEntregaIdAndDataAndAtivoTrue(horario.getId(), data));

        if (capacidade <= 0) {
            throw new ConflitoException("A faixa das " + horario.getHorario()
                    + " não está disponível nesta data.");
        }

        if (validarAntecedencia) {
            ConfiguracaoLoja config = configuracaoLojaService.carregar();
            ZonedDateTime limite = data.atTime(horario.getHorario())
                    .atZone(propriedades.zona())
                    .minus(Duration.ofMinutes(config.getAntecedenciaMinimaEntregaMinutos()));

            if (propriedades.agora().isAfter(limite)) {
                throw new RegraNegocioException("A faixa das " + horario.getHorario()
                        + " exige pedido com pelo menos "
                        + config.getAntecedenciaMinimaEntregaMinutos()
                        + " minutos de antecedência.");
            }
        }

        long ocupadas = horarioRepository.contarOcupadas(horario.getId(), data);

        if (ocupadas >= capacidade) {
            throw new ConflitoException("A faixa das " + horario.getHorario()
                    + " está lotada. Escolha outro horário.");
        }
    }

    private int capacidadeEfetiva(HorarioEntrega horario, Optional<ExcecaoHorarioEntrega> excecao) {
            if (!Boolean.TRUE.equals(horario.getAtivo())) {
                return 0;
            }
            return excecao.map(ExcecaoHorarioEntrega::getCapacidadeMaxima).orElse(horario.getCapacidadeMaxima());
        }

        private String motivoIndisponivel(HorarioEntrega h, LocalDate data, int capacidade,
                long vagas, boolean regrasCliente, ConfiguracaoLoja config, ZonedDateTime agora) {
            if (!Boolean.TRUE.equals(h.getAtivo())) {
                return "Faixa inativa";
            }
            if (capacidade <= 0) {
                return "Faixa fechada nesta data";
            }
            if (vagas <= 0) {
                return "Lotada";
            }

            var janela = horarioFuncionamentoService.janelaEfetiva(data, h.getPeriodo());

            if (janela.isEmpty()) {
                return "Loja fechada neste período";
            }
            if (!janela.get().abertaEm(h.getHorario())) {
                return "Faixa fora do horário de funcionamento";
            }
            if (!regrasCliente) {
                return null;
            }
            if (!Boolean.TRUE.equals(config.getAceitaEntregas())) {
                return "Entregas desativadas";
            }
            if (!canalVendaService.webAceitandoPedidos()) {
                return "Pedidos pelo site temporariamente indisponíveis";
            }
            if (!data.equals(agora.toLocalDate())) {
                return "Entregas apenas para o mesmo dia";
            }
            if (!janela.get().aceitaWebEm(agora.toLocalTime())) {
                return "Fora do horário de pedidos pelo site";
            }

            ZonedDateTime limite = data.atTime(h.getHorario())
                    .atZone(propriedades.zona())
                    .minusMinutes(config.getAntecedenciaMinimaEntregaMinutos());

            if (agora.isAfter(limite)) {
                return "Antecedência mínima não atendida";
            }

            return null;
        }

    private void aplicar(HorarioEntrega horario, HorarioEntregaRequest dados) {
        horario.setHorario(dados.horario());
        horario.setPeriodo(dados.periodo());
        horario.setCapacidadeMaxima(dados.capacidadeMaxima());
        if (dados.ativo() != null) {
            horario.setAtivo(dados.ativo());
        }
    }
}
