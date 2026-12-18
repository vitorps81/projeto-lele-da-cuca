package br.com.leledacuca.api.financeiro.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.financeiro.dto.FormaPagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.FormaPagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.FormaPagamento;
import br.com.leledacuca.api.financeiro.mapper.FormaPagamentoMapper;
import br.com.leledacuca.api.financeiro.repository.FormaPagamentoRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

@Service
public class FormaPagamentoService {

    private final FormaPagamentoRepository formaRepository;
    private final FormaPagamentoMapper formaMapper;

    public FormaPagamentoService(FormaPagamentoRepository formaRepository, FormaPagamentoMapper formaMapper) {
        this.formaRepository = formaRepository;
        this.formaMapper = formaMapper;
    }

    /** Formas exibidas ao cliente no Web Site App (ativas, sem o registro técnico PLATAFORMA). */
    @Transactional(readOnly = true)
    public List<FormaPagamentoResponse> listarPublicas() {
        return formaRepository.findAllByOrderByOrdemExibicaoAscNomeAsc().stream()
                .filter(f -> Boolean.TRUE.equals(f.getAtivo()) && !FormaPagamento.PLATAFORMA.equals(f.getCodigo()))
                .map(formaMapper::paraResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FormaPagamentoResponse> listar() {
        return formaRepository.findAllByOrderByOrdemExibicaoAscNomeAsc().stream().map(formaMapper::paraResponse).toList();
    }

    @Transactional
    public FormaPagamentoResponse atualizar(Long id, FormaPagamentoRequest dados) {
        FormaPagamento forma = carregar(id);
        forma.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        forma.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        if (dados.ordemExibicao() != null) {
            forma.setOrdemExibicao(dados.ordemExibicao());
        }
        forma.setAtivo(dados.ativo());
        return formaMapper.paraResponse(formaRepository.save(forma));
    }

    public FormaPagamento carregar(Long id) {
        return formaRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Forma de pagamento", id));
    }
}
