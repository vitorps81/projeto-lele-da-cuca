package br.com.leledacuca.api.entrega.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.entrega.dto.ExcecaoHorarioEntregaRequest;
import br.com.leledacuca.api.entrega.dto.ExcecaoHorarioEntregaResponse;
import br.com.leledacuca.api.entrega.entity.ExcecaoHorarioEntrega;
import br.com.leledacuca.api.entrega.mapper.ExcecaoHorarioEntregaMapper;
import br.com.leledacuca.api.entrega.repository.ExcecaoHorarioEntregaRepository;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Exceções de capacidade por faixa/data. Reduzir a capacidade não cancela pedidos já aceitos:
 * a faixa apenas deixa de aceitar novos pedidos até ficar abaixo do novo limite.
 */
@Service
public class ExcecaoHorarioEntregaService {

    private final ExcecaoHorarioEntregaRepository excecaoRepository;
    private final ExcecaoHorarioEntregaMapper excecaoMapper;
    private final HorarioEntregaService horarioEntregaService;

    public ExcecaoHorarioEntregaService(ExcecaoHorarioEntregaRepository excecaoRepository,
            ExcecaoHorarioEntregaMapper excecaoMapper, HorarioEntregaService horarioEntregaService) {
        this.excecaoRepository = excecaoRepository;
        this.excecaoMapper = excecaoMapper;
        this.horarioEntregaService = horarioEntregaService;
    }

    @Transactional(readOnly = true)
    public List<ExcecaoHorarioEntregaResponse> listar(LocalDate inicio, LocalDate fim) {
        if (fim.isBefore(inicio)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à inicial.");
        }
        return excecaoRepository.findByDataBetweenOrderByDataAsc(inicio, fim).stream()
                .map(excecaoMapper::paraResponse)
                .toList();
    }

    @Transactional
    public ExcecaoHorarioEntregaResponse criar(ExcecaoHorarioEntregaRequest dados) {
        horarioEntregaService.carregar(dados.horarioEntregaId());
        if (excecaoRepository.findByHorarioEntregaIdAndData(dados.horarioEntregaId(), dados.data()).isPresent()) {
            throw new ConflitoException("Já existe exceção para esta faixa e data. Edite a existente.");
        }
        ExcecaoHorarioEntrega excecao = new ExcecaoHorarioEntrega();
        aplicar(excecao, dados);
        return excecaoMapper.paraResponse(excecaoRepository.save(excecao));
    }

    @Transactional
    public ExcecaoHorarioEntregaResponse atualizar(Long id, ExcecaoHorarioEntregaRequest dados) {
        ExcecaoHorarioEntrega excecao = excecaoRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Exceção de faixa", id));
        horarioEntregaService.carregar(dados.horarioEntregaId());
        excecaoRepository.findByHorarioEntregaIdAndData(dados.horarioEntregaId(), dados.data())
                .filter(outra -> !outra.getId().equals(id))
                .ifPresent(outra -> {
                    throw new ConflitoException("Já existe exceção para esta faixa e data.");
                });
        aplicar(excecao, dados);
        return excecaoMapper.paraResponse(excecaoRepository.save(excecao));
    }

    private void aplicar(ExcecaoHorarioEntrega excecao, ExcecaoHorarioEntregaRequest dados) {
        excecao.setHorarioEntregaId(dados.horarioEntregaId());
        excecao.setData(dados.data());
        excecao.setCapacidadeMaxima(dados.capacidadeMaxima());
        excecao.setMotivo(NormalizacaoUtil.textoOuNulo(dados.motivo()));
        excecao.setAtivo(dados.ativo() == null || dados.ativo());
    }
}
