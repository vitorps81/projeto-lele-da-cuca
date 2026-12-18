package br.com.leledacuca.api.cardapio.service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cardapio.dto.CategoriaRequest;
import br.com.leledacuca.api.cardapio.dto.CategoriaResponse;
import br.com.leledacuca.api.cardapio.entity.Categoria;
import br.com.leledacuca.api.cardapio.mapper.CategoriaMapper;
import br.com.leledacuca.api.cardapio.repository.CategoriaRepository;
import br.com.leledacuca.api.cardapio.repository.ProdutoRepository;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProdutoRepository produtoRepository;
    private final CategoriaMapper categoriaMapper;

    public CategoriaService(CategoriaRepository categoriaRepository, ProdutoRepository produtoRepository,
            CategoriaMapper categoriaMapper) {
        this.categoriaRepository = categoriaRepository;
        this.produtoRepository = produtoRepository;
        this.categoriaMapper = categoriaMapper;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar(boolean somenteAtivas) {
        List<Categoria> categorias = somenteAtivas
                ? categoriaRepository.findByAtivoTrueOrderByOrdemExibicaoAscNomeAsc()
                : categoriaRepository.findAllByOrderByOrdemExibicaoAscNomeAsc();
        return categorias.stream().map(categoriaMapper::paraResponse).toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse obter(Long id) {
        return categoriaMapper.paraResponse(carregar(id));
    }

    @Transactional
    public CategoriaResponse criar(CategoriaRequest dados) {
        Categoria categoria = new Categoria();
        aplicar(categoria, dados);
        return categoriaMapper.paraResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse atualizar(Long id, CategoriaRequest dados) {
        Categoria categoria = carregar(id);
        aplicar(categoria, dados);
        return categoriaMapper.paraResponse(categoriaRepository.save(categoria));
    }

    /** Exclusão lógica. Categoria com produtos ativos não pode ser desativada. */
    @Transactional
    public CategoriaResponse alterarAtivo(Long id, boolean ativo) {
        Categoria categoria = carregar(id);
        if (!ativo && produtoRepository.countByCategoriaIdAndAtivoTrue(id) > 0) {
            throw new RegraNegocioException("Desative ou mova os produtos ativos antes de desativar a categoria.");
        }
        categoria.setAtivo(ativo);
        return categoriaMapper.paraResponse(categoriaRepository.save(categoria));
    }

    /** Ordenação manual: a posição na lista vira a ordem de exibição. */
    @Transactional
    public List<CategoriaResponse> reordenar(CategoriaRequest.Reordenacao dados) {
        if (new HashSet<>(dados.ids()).size() != dados.ids().size()) {
            throw new RegraNegocioException("A lista de categorias contém itens repetidos.");
        }
        Map<Long, Categoria> porId = categoriaRepository.findAllById(dados.ids()).stream()
                .collect(Collectors.toMap(Categoria::getId, Function.identity()));
        for (int i = 0; i < dados.ids().size(); i++) {
            Long id = dados.ids().get(i);
            Categoria categoria = porId.get(id);
            if (categoria == null) {
                throw RecursoNaoEncontradoException.de("Categoria", id);
            }
            categoria.setOrdemExibicao(i);
        }
        categoriaRepository.saveAll(porId.values());
        return listar(false);
    }

    public Categoria carregar(Long id) {
        return categoriaRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Categoria", id));
    }

    private void aplicar(Categoria categoria, CategoriaRequest dados) {
        String nome = NormalizacaoUtil.textoOuNulo(dados.nome());
        if (categoriaRepository.existeNome(nome, categoria.getId())) {
            throw new ConflitoException("Já existe uma categoria com este nome.");
        }
        categoria.setNome(nome);
        categoria.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        categoria.setImagemUrl(NormalizacaoUtil.textoOuNulo(dados.imagemUrl()));
        if (dados.ordemExibicao() != null) {
            categoria.setOrdemExibicao(dados.ordemExibicao());
        }
        if (dados.ativo() != null) {
            categoria.setAtivo(dados.ativo());
        }
    }
}
