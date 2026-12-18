package br.com.leledacuca.api.administracao.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.dto.ExcecaoFuncionamentoRequest;
import br.com.leledacuca.api.administracao.dto.ExcecaoFuncionamentoResponse;
import br.com.leledacuca.api.administracao.entity.ExcecaoFuncionamento;
import br.com.leledacuca.api.administracao.mapper.ExcecaoFuncionamentoMapper;
import br.com.leledacuca.api.administracao.repository.ExcecaoFuncionamentoRepository;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/** Exceções por data/período (feriados, fechamentos, horários especiais). */
@Service
public class ExcecaoFuncionamentoService {

    private final ExcecaoFuncionamentoRepository excecaoRepository;
    private final ExcecaoFuncionamentoMapper excecaoMapper;

    public ExcecaoFuncionamentoService(ExcecaoFuncionamentoRepository excecaoRepository,
            ExcecaoFuncionamentoMapper excecaoMapper) {
        this.excecaoRepository = excecaoRepository;
        this.excecaoMapper = excecaoMapper;
    }

    @Transactional(readOnly = true)
    public List<ExcecaoFuncionamentoResponse> listar(LocalDate inicio, LocalDate fim) {
        if (fim.isBefore(inicio)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à inicial.");
        }
        return excecaoRepository.findByDataBetweenOrderByDataAscPeriodoAsc(inicio, fim).stream()
                .map(excecaoMapper::paraResponse)
                .toList();
    }

    @Transactional
    public ExcecaoFuncionamentoResponse criar(ExcecaoFuncionamentoRequest dados) {
        if (excecaoRepository.findByDataAndPeriodo(dados.data(), dados.periodo()).isPresent()) {
            throw new ConflitoException("Já existe exceção para esta data e período. Edite a existente.");
        }
        ExcecaoFuncionamento excecao = new ExcecaoFuncionamento();
        aplicar(excecao, dados);
        return excecaoMapper.paraResponse(excecaoRepository.save(excecao));
    }

    @Transactional
    public ExcecaoFuncionamentoResponse atualizar(Long id, ExcecaoFuncionamentoRequest dados) {
        ExcecaoFuncionamento excecao = carregar(id);
        excecaoRepository.findByDataAndPeriodo(dados.data(), dados.periodo())
                .filter(outra -> !outra.getId().equals(id))
                .ifPresent(outra -> {
                    throw new ConflitoException("Já existe exceção para esta data e período.");
                });
        aplicar(excecao, dados);
        return excecaoMapper.paraResponse(excecaoRepository.save(excecao));
    }

    /** Desativa a exceção (o horário semanal volta a valer). */
    @Transactional
    public void desativar(Long id) {
        ExcecaoFuncionamento excecao = carregar(id);
        excecao.setAtivo(false);
        excecaoRepository.save(excecao);
    }

    private ExcecaoFuncionamento carregar(Long id) {
        return excecaoRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Exceção de funcionamento", id));
    }

    private void aplicar(ExcecaoFuncionamento excecao, ExcecaoFuncionamentoRequest dados) {
        boolean fechado = dados.fechado();
        if (fechado) {
            if (dados.horaAbertura() != null || dados.horaFechamento() != null
                    || dados.inicioPedidosWeb() != null || dados.fimPedidosWeb() != null) {
                throw new RegraNegocioException("Exceção de fechamento não deve ter horários.");
            }
        } else {
            if (dados.horaAbertura() == null || dados.horaFechamento() == null) {
                throw new RegraNegocioException("Informe abertura e fechamento do horário especial.");
            }
            HorarioFuncionamentoService.validarHoras(dados.horaAbertura(), dados.horaFechamento(),
                    dados.inicioPedidosWeb(), dados.fimPedidosWeb());
        }
        excecao.setData(dados.data());
        excecao.setPeriodo(dados.periodo());
        excecao.setFechado(fechado);
        excecao.setHoraAbertura(dados.horaAbertura());
        excecao.setHoraFechamento(dados.horaFechamento());
        excecao.setInicioPedidosWeb(dados.inicioPedidosWeb());
        excecao.setFimPedidosWeb(dados.fimPedidosWeb());
        excecao.setMotivo(NormalizacaoUtil.textoOuNulo(dados.motivo()));
        excecao.setAtivo(dados.ativo() == null || dados.ativo());
    }
}
