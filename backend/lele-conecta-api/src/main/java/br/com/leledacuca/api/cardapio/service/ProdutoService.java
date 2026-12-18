package br.com.leledacuca.api.cardapio.service;

import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cardapio.dto.ProdutoRequest;
import br.com.leledacuca.api.cardapio.dto.ProdutoResponse;
import br.com.leledacuca.api.cardapio.entity.Categoria;
import br.com.leledacuca.api.cardapio.entity.Produto;
import br.com.leledacuca.api.cardapio.mapper.ProdutoMapper;
import br.com.leledacuca.api.cardapio.repository.ProdutoRepository;
import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Produtos do cardápio: cadastro, disponibilidade, destaques, ordenação manual e ações em massa
 * transacionais (todas aplicadas ou nenhuma).
 */
@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final ProdutoMapper produtoMapper;
    private final CategoriaService categoriaService;
    private final PromocaoService promocaoService;

    public ProdutoService(ProdutoRepository produtoRepository, ProdutoMapper produtoMapper,
            CategoriaService categoriaService, PromocaoService promocaoService) {
        this.produtoRepository = produtoRepository;
        this.produtoMapper = produtoMapper;
        this.categoriaService = categoriaService;
        this.promocaoService = promocaoService;
    }

    // ------------------------------------------------------------ Público

    /** Cardápio público agrupado por categoria, opcionalmente filtrado pelo período (ALMOCO/JANTAR). */
    @Transactional(readOnly = true)
    public ProdutoResponse.Cardapio cardapio(Periodo periodo) {
        Map<Long, ProdutoResponse.CategoriaCardapio> categorias = new LinkedHashMap<>();
        Map<Long, List<ProdutoResponse>> produtosPorCategoria = new LinkedHashMap<>();
        for (Produto produto : produtoRepository.listarCardapio()) {
            if (periodo != null && !produto.getPeriodoVenda().atende(periodo)) {
                continue;
            }
            Categoria categoria = produto.getCategoria();
            produtosPorCategoria.computeIfAbsent(categoria.getId(), id -> new java.util.ArrayList<>())
                    .add(produtoMapper.paraResponse(produto));
            categorias.putIfAbsent(categoria.getId(), new ProdutoResponse.CategoriaCardapio(categoria.getId(),
                    categoria.getNome(), categoria.getDescricao(), categoria.getImagemUrl(), List.of()));
        }
        List<ProdutoResponse.CategoriaCardapio> resultado = categorias.values().stream()
                .map(c -> new ProdutoResponse.CategoriaCardapio(c.id(), c.nome(), c.descricao(), c.imagemUrl(),
                        List.copyOf(produtosPorCategoria.get(c.id()))))
                .toList();
        return new ProdutoResponse.Cardapio(resultado, promocaoService.marmitaVigenteHoje().orElse(null));
    }

    @Transactional(readOnly = true)
    public ProdutoResponse obterPublico(Long id) {
        Produto produto = carregar(id);
        if (!Boolean.TRUE.equals(produto.getAtivo()) || !Boolean.TRUE.equals(produto.getCategoria().getAtivo())) {
            throw RecursoNaoEncontradoException.de("Produto", id);
        }
        return produtoMapper.paraResponse(produto);
    }

    // ------------------------------------------------------------ Loja

    @Transactional(readOnly = true)
    public PaginaResponse<ProdutoResponse> pesquisar(Long categoriaId, Boolean ativo, Boolean disponivel, String busca,
            Pageable pageable) {
        return PaginaResponse.de(
                produtoRepository.pesquisar(categoriaId, ativo, disponivel, NormalizacaoUtil.busca(busca), pageable),
                produtoMapper::paraResponse);
    }

    @Transactional(readOnly = true)
    public ProdutoResponse obter(Long id) {
        return produtoMapper.paraResponse(carregar(id));
    }

    @Transactional
    public ProdutoResponse criar(ProdutoRequest dados) {
        Produto produto = new Produto();
        String codigo = NormalizacaoUtil.textoOuNulo(dados.codigo());
        if (codigo == null) {
            codigo = produtoRepository.proximoCodigo();
        } else if (produtoRepository.existsByCodigo(codigo.toUpperCase())) {
            throw new ConflitoException("Já existe um produto com este código.");
        }
        produto.setCodigo(codigo.toUpperCase());
        aplicar(produto, dados);
        return produtoMapper.paraResponse(produtoRepository.save(produto));
    }

    /** O novo preço vale para pedidos futuros; pedidos existentes mantêm o preço histórico. */
    @Transactional
    public ProdutoResponse atualizar(Long id, ProdutoRequest dados) {
        Produto produto = carregar(id);
        String codigo = NormalizacaoUtil.textoOuNulo(dados.codigo());
        if (codigo != null && !codigo.equalsIgnoreCase(produto.getCodigo())) {
            if (produtoRepository.existsByCodigo(codigo.toUpperCase())) {
                throw new ConflitoException("Já existe um produto com este código.");
            }
            produto.setCodigo(codigo.toUpperCase());
        }
        aplicar(produto, dados);
        return produtoMapper.paraResponse(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse.ResultadoAcaoEmMassa acaoEmMassa(ProdutoRequest.AcaoEmMassa dados) {
        List<Produto> produtos = carregarTodos(dados.ids());
        Categoria destino = null;
        if (dados.acao() == ProdutoRequest.Acao.MOVER_CATEGORIA) {
            if (dados.categoriaId() == null) {
                throw new RegraNegocioException("Informe a categoria de destino.");
            }
            destino = categoriaService.carregar(dados.categoriaId());
        }
        for (Produto produto : produtos) {
            switch (dados.acao()) {
                case ATIVAR -> produto.setAtivo(true);
                case DESATIVAR -> {
                    produto.setAtivo(false);
                    produto.setDisponivel(false);
                }
                case DISPONIBILIZAR -> {
                    if (!Boolean.TRUE.equals(produto.getAtivo())) {
                        throw new RegraNegocioException(
                                "Ative o produto antes de disponibilizá-lo.");
                    }
                    produto.setDisponivel(true);
                }
                case INDISPONIBILIZAR -> produto.setDisponivel(false);
                case DESTACAR -> produto.setDestaque(true);
                case REMOVER_DESTAQUE -> produto.setDestaque(false);
                case INCLUIR_PROMOCAO_MARMITA -> produto.setParticipaPromocaoMarmita(true);
                case EXCLUIR_PROMOCAO_MARMITA -> produto.setParticipaPromocaoMarmita(false);
                case MOVER_CATEGORIA -> produto.setCategoria(destino);
            }
        }
        produtoRepository.saveAll(produtos);
        return new ProdutoResponse.ResultadoAcaoEmMassa(dados.acao().name(), produtos.size());
    }

    /** Ordenação manual dentro de uma categoria: a posição na lista vira a ordem de exibição. */
    @Transactional
    public void reordenar(Long categoriaId, ProdutoRequest.Reordenacao dados) {
        List<Produto> produtos = carregarTodos(dados.ids());
        Map<Long, Produto> porId = produtos.stream().collect(Collectors.toMap(Produto::getId, Function.identity()));
        for (int i = 0; i < dados.ids().size(); i++) {
            Produto produto = porId.get(dados.ids().get(i));
            if (!produto.getCategoria().getId().equals(categoriaId)) {
                throw new RegraNegocioException("O produto " + produto.getCodigo() + " não pertence a esta categoria.");
            }
            produto.setOrdemExibicao(i);
        }
        produtoRepository.saveAll(produtos);
    }

    /** Usado pelo módulo de pedidos: produtos por id (todos precisam existir). */
    @Transactional(readOnly = true)
    public Map<Long, Produto> carregarMapa(Collection<Long> ids) {
        Map<Long, Produto> mapa = produtoRepository.buscarPorIds(new HashSet<>(ids)).stream()
                .collect(Collectors.toMap(Produto::getId, Function.identity()));
        for (Long id : ids) {
            if (!mapa.containsKey(id)) {
                throw RecursoNaoEncontradoException.de("Produto", id);
            }
        }
        return mapa;
    }

    public Produto carregar(Long id) {
        return produtoRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Produto", id));
    }

    private List<Produto> carregarTodos(List<Long> ids) {
        if (new HashSet<>(ids).size() != ids.size()) {
            throw new RegraNegocioException("A lista de produtos contém itens repetidos.");
        }
        return List.copyOf(carregarMapa(ids).values());
    }

    private void aplicar(Produto produto, ProdutoRequest dados) {
        produto.setCategoria(categoriaService.carregar(dados.categoriaId()));
        produto.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        produto.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        produto.setPreco(NormalizacaoUtil.dinheiro(dados.preco()));
        produto.setImagemUrl(NormalizacaoUtil.textoOuNulo(dados.imagemUrl()));
        produto.setPeriodoVenda(dados.periodoVenda());
        if (dados.disponivel() != null) {
            produto.setDisponivel(dados.disponivel());
        }
        if (dados.destaque() != null) {
            produto.setDestaque(dados.destaque());
        }
        if (dados.participaPromocaoMarmita() != null) {
            produto.setParticipaPromocaoMarmita(dados.participaPromocaoMarmita());
        }
        if (dados.ordemExibicao() != null) {
            produto.setOrdemExibicao(dados.ordemExibicao());
        }
        if (dados.ativo() != null) {
            produto.setAtivo(dados.ativo());
        }
        if (!Boolean.TRUE.equals(produto.getAtivo())) {
            produto.setDisponivel(false);
        }
    }
}
