package br.com.leledacuca.api.administracao.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.administracao.dto.CanalVendaRequest;
import br.com.leledacuca.api.administracao.dto.CanalVendaResponse;
import br.com.leledacuca.api.administracao.entity.CanalVenda;
import br.com.leledacuca.api.administracao.mapper.CanalVendaMapper;
import br.com.leledacuca.api.administracao.repository.CanalVendaRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

@Service
public class CanalVendaService {

    private final CanalVendaRepository canalVendaRepository;
    private final CanalVendaMapper canalVendaMapper;

    public CanalVendaService(CanalVendaRepository canalVendaRepository, CanalVendaMapper canalVendaMapper) {
        this.canalVendaRepository = canalVendaRepository;
        this.canalVendaMapper = canalVendaMapper;
    }

    @Transactional(readOnly = true)
    public List<CanalVendaResponse> listar() {
        return canalVendaRepository.findAllByOrderByOrdemExibicaoAscNomeAsc().stream()
                .map(canalVendaMapper::paraResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CanalVendaResponse obter(Long id) {
        return canalVendaMapper.paraResponse(carregar(id));
    }

    /**
     * Atualiza exibição e recebimento de pedidos. Para o canal WEB, "aceitaPedidos" abre/fecha o
     * Web Site App para novos pedidos. Integrações externas ainda não existem (integracao_ativa = false).
     */
    @Transactional
    public CanalVendaResponse atualizar(Long id, CanalVendaRequest dados) {
        CanalVenda canal = carregar(id);
        canal.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        canal.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        canal.setUrlExterna(NormalizacaoUtil.textoOuNulo(dados.urlExterna()));
        canal.setAceitaPedidos(dados.aceitaPedidos());
        if (dados.ordemExibicao() != null) {
            canal.setOrdemExibicao(dados.ordemExibicao());
        }
        canal.setAtivo(dados.ativo());
        return canalVendaMapper.paraResponse(canalVendaRepository.save(canal));
    }

    @Transactional(readOnly = true)
    public CanalVenda carregarPorCodigo(String codigo) {
        return canalVendaRepository.findByCodigo(codigo)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Canal de venda", codigo));
    }

    /** O Web Site App está recebendo pedidos? (canal WEB ativo e aceitando pedidos) */
    @Transactional(readOnly = true)
    public boolean webAceitandoPedidos() {
        return canalVendaRepository.findByCodigo(CanalVenda.WEB)
                .map(c -> Boolean.TRUE.equals(c.getAtivo()) && Boolean.TRUE.equals(c.getAceitaPedidos()))
                .orElse(false);
    }

    public CanalVenda carregar(Long id) {
        return canalVendaRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Canal de venda", id));
    }
}
