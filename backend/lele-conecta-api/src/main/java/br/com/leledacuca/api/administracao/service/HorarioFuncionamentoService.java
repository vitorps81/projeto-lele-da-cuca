package br.com.leledacuca.api.administracao.service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoRequest;
import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse.Janela;
import br.com.leledacuca.api.administracao.entity.ExcecaoFuncionamento;
import br.com.leledacuca.api.administracao.entity.HorarioFuncionamento;
import br.com.leledacuca.api.administracao.mapper.HorarioFuncionamentoMapper;
import br.com.leledacuca.api.administracao.repository.ExcecaoFuncionamentoRepository;
import br.com.leledacuca.api.administracao.repository.HorarioFuncionamentoRepository;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;

/**
 * Horários semanais (oito períodos) e cálculo da janela efetiva de cada período:
 * uma exceção ativa para a data/período substitui o horário semanal.
 */
@Service
public class HorarioFuncionamentoService {

    private final HorarioFuncionamentoRepository horarioRepository;
    private final ExcecaoFuncionamentoRepository excecaoRepository;
    private final HorarioFuncionamentoMapper horarioMapper;
    private final AppProperties propriedades;

    public HorarioFuncionamentoService(HorarioFuncionamentoRepository horarioRepository,
            ExcecaoFuncionamentoRepository excecaoRepository, HorarioFuncionamentoMapper horarioMapper,
            AppProperties propriedades) {
        this.horarioRepository = horarioRepository;
        this.excecaoRepository = excecaoRepository;
        this.horarioMapper = horarioMapper;
        this.propriedades = propriedades;
    }

    @Transactional(readOnly = true)
    public List<HorarioFuncionamentoResponse> listar() {
        return horarioRepository.findAllByOrderByDiaSemanaAscHoraAberturaAsc().stream()
                .map(horarioMapper::paraResponse)
                .toList();
    }

    @Transactional
    public HorarioFuncionamentoResponse criar(HorarioFuncionamentoRequest dados) {
        if (horarioRepository.existsByDiaSemanaAndPeriodo(dados.diaSemana().shortValue(), dados.periodo())) {
            throw new ConflitoException("Já existe horário cadastrado para este dia e período.");
        }
        HorarioFuncionamento horario = new HorarioFuncionamento();
        aplicar(horario, dados);
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    @Transactional
    public HorarioFuncionamentoResponse atualizar(Long id, HorarioFuncionamentoRequest dados) {
        HorarioFuncionamento horario = carregar(id);
        if ((horario.getDiaSemana() != dados.diaSemana().shortValue() || horario.getPeriodo() != dados.periodo())
                && horarioRepository.existsByDiaSemanaAndPeriodo(dados.diaSemana().shortValue(), dados.periodo())) {
            throw new ConflitoException("Já existe horário cadastrado para este dia e período.");
        }
        aplicar(horario, dados);
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    @Transactional
    public HorarioFuncionamentoResponse alterarAtivo(Long id, boolean ativo) {
        HorarioFuncionamento horario = carregar(id);
        horario.setAtivo(ativo);
        if (ativo) {
            verificarSobreposicao(horario);
        }
        return horarioMapper.paraResponse(horarioRepository.save(horario));
    }

    /** Janela efetiva do período na data: exceção ativa > horário semanal ativo > fechado. */
    @Transactional(readOnly = true)
    public Optional<Janela> janelaEfetiva(LocalDate data, Periodo periodo) {
        Optional<ExcecaoFuncionamento> excecao = excecaoRepository.findByDataAndPeriodoAndAtivoTrue(data, periodo);
        if (excecao.isPresent()) {
            ExcecaoFuncionamento e = excecao.get();
            if (Boolean.TRUE.equals(e.getFechado())) {
                return Optional.empty();
            }
            return Optional.of(new Janela(data, periodo.name(), e.getHoraAbertura(), e.getHoraFechamento(),
                    e.getInicioPedidosWeb(), e.getFimPedidosWeb(), true));
        }
        short dia = (short) data.getDayOfWeek().getValue();
        return horarioRepository.findByDiaSemanaAndPeriodoAndAtivoTrue(dia, periodo)
                .map(h -> new Janela(data, periodo.name(), h.getHoraAbertura(), h.getHoraFechamento(),
                        h.getInicioPedidosWeb(), h.getFimPedidosWeb(), false));
    }

    @Transactional(readOnly = true)
    public List<Janela> janelasDoDia(LocalDate data) {
        List<Janela> janelas = new ArrayList<>();
        for (Periodo periodo : Periodo.values()) {
            janelaEfetiva(data, periodo).ifPresent(janelas::add);
        }
        return janelas;
    }

    /** Situação atual da loja (horário). Canal e modalidade são verificados à parte. */
    @Transactional(readOnly = true)
    public HorarioFuncionamentoResponse.Situacao situacaoAtual(String mensagemLojaFechada) {
        ZonedDateTime agora = propriedades.agora();
        LocalDate hoje = agora.toLocalDate();
        LocalTime hora = agora.toLocalTime();
        List<Janela> janelas = janelasDoDia(hoje);

        String periodoAberto = janelas.stream().filter(j -> j.abertaEm(hora)).map(Janela::periodo).findFirst().orElse(null);
        String periodoWeb = janelas.stream().filter(j -> j.aceitaWebEm(hora)).map(Janela::periodo).findFirst().orElse(null);

        String mensagem;
        if (periodoAberto != null) {
            mensagem = "Loja aberta.";
        } else if (periodoWeb != null) {
            mensagem = "Recebendo pedidos antecipados pelo site.";
        } else {
            mensagem = mensagemLojaFechada != null ? mensagemLojaFechada : "Loja fechada no momento.";
        }
        return new HorarioFuncionamentoResponse.Situacao(hoje, periodoAberto != null, periodoAberto,
                periodoWeb != null, periodoWeb, mensagem, janelas);
    }

    public HorarioFuncionamento carregar(Long id) {
        return horarioRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Horário de funcionamento", id));
    }

    private void aplicar(HorarioFuncionamento horario, HorarioFuncionamentoRequest dados) {
        validarHoras(dados.horaAbertura(), dados.horaFechamento(), dados.inicioPedidosWeb(), dados.fimPedidosWeb());
        horario.setDiaSemana(dados.diaSemana().shortValue());
        horario.setPeriodo(dados.periodo());
        horario.setHoraAbertura(dados.horaAbertura());
        horario.setHoraFechamento(dados.horaFechamento());
        horario.setInicioPedidosWeb(dados.inicioPedidosWeb());
        horario.setFimPedidosWeb(dados.fimPedidosWeb());
        if (dados.ativo() != null) {
            horario.setAtivo(dados.ativo());
        }
        if (Boolean.TRUE.equals(horario.getAtivo())) {
            verificarSobreposicao(horario);
        }
    }

    /** AT-19: horários ativos do mesmo dia não podem se sobrepor. */
    private void verificarSobreposicao(HorarioFuncionamento horario) {
        for (HorarioFuncionamento outro : horarioRepository.findAllByOrderByDiaSemanaAscHoraAberturaAsc()) {
            boolean mesmo = horario.getId() != null && horario.getId().equals(outro.getId());
            if (!mesmo && Boolean.TRUE.equals(outro.getAtivo())
                    && outro.getDiaSemana().equals(horario.getDiaSemana())
                    && horario.getHoraAbertura().isBefore(outro.getHoraFechamento())
                    && outro.getHoraAbertura().isBefore(horario.getHoraFechamento())) {
                throw new ConflitoException("O horário se sobrepõe ao período " + outro.getPeriodo() + " do mesmo dia.");
            }
        }
    }

    static void validarHoras(LocalTime abertura, LocalTime fechamento, LocalTime inicioWeb, LocalTime fimWeb) {
        if (!fechamento.isAfter(abertura)) {
            throw new RegraNegocioException("O horário de fechamento deve ser depois da abertura.");
        }
        if ((inicioWeb == null) != (fimWeb == null)) {
            throw new RegraNegocioException("Informe o início e o fim dos pedidos pelo site, ou deixe ambos vazios.");
        }
        if (inicioWeb != null && (!fimWeb.isAfter(inicioWeb) || fimWeb.isAfter(fechamento))) {
            throw new RegraNegocioException(
                    "O fim dos pedidos pelo site deve ser depois do início e até o horário de fechamento.");
        }
    }
}
