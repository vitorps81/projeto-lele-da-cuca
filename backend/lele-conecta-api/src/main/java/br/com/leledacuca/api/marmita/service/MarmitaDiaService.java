package br.com.leledacuca.api.marmita.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import br.com.leledacuca.api.cardapio.entity.Produto;
import br.com.leledacuca.api.cardapio.entity.Promocao;
import br.com.leledacuca.api.cardapio.repository.ProdutoRepository;
import br.com.leledacuca.api.cardapio.repository.PromocaoRepository;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.marmita.dto.MarmitaDiaRequest;
import br.com.leledacuca.api.marmita.dto.MarmitaDiaResponse;
import br.com.leledacuca.api.marmita.entity.MarmitaDia;
import br.com.leledacuca.api.marmita.entity.MarmitaDia.Status;
import br.com.leledacuca.api.marmita.entity.MarmitaDiaItem;
import br.com.leledacuca.api.marmita.entity.MarmitaDiaItem.Categoria;
import br.com.leledacuca.api.marmita.mapper.MarmitaDiaMapper;
import br.com.leledacuca.api.marmita.repository.MarmitaDiaRepository;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Cardápio diário da Marmita do Dia.
 * - Rascunho (PREPARACAO/PUBLICADO): editável; o cliente só vê a última publicação.
 * - Publicar: valida, grava o snapshot, sincroniza o produto vendido (preço normal e disponibilidade)
 *   e as condições da promoção do dia (linha própria em "promocoes", vinculada por promocao_id).
 * - Encerrar: cardápio fica somente leitura; se for o de hoje, o produto deixa de estar disponível.
 * Regra de preço: com a promoção ligada e 2+ unidades elegíveis, todas saem pelo valor promocional;
 * 1 unidade ou promoção desligada = preço normal (o cálculo fica no PedidoService/CalculadoraPedido).
 */
@Service
public class MarmitaDiaService {

    public static final String CODIGO_PRODUTO_PADRAO = "MARMITA-DIA";
    private static final List<String> ALIMENTOS_FIXOS = List.of("Arroz", "Feijão");
    private static final BigDecimal VALOR_PADRAO = new BigDecimal("22.00");
    private static final DateTimeFormatter DATA_BR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final MarmitaDiaRepository marmitaRepository;
    private final ProdutoRepository produtoRepository;
    private final PromocaoRepository promocaoRepository;
    private final MarmitaDiaMapper marmitaMapper;
    private final SessaoService sessaoService;
    private final ObjectMapper objectMapper;
    private final AppProperties propriedades;

    public MarmitaDiaService(MarmitaDiaRepository marmitaRepository, ProdutoRepository produtoRepository,
            PromocaoRepository promocaoRepository, MarmitaDiaMapper marmitaMapper, SessaoService sessaoService,
            ObjectMapper objectMapper, AppProperties propriedades) {
        this.marmitaRepository = marmitaRepository;
        this.produtoRepository = produtoRepository;
        this.promocaoRepository = promocaoRepository;
        this.marmitaMapper = marmitaMapper;
        this.sessaoService = sessaoService;
        this.objectMapper = objectMapper;
        this.propriedades = propriedades;
    }

    // ------------------------------------------------------------ Consultas

    @Transactional(readOnly = true)
    public List<MarmitaDiaResponse> listar(LocalDate inicio, LocalDate fim) {
        LocalDate ate = fim != null ? fim : propriedades.hoje().plusDays(7);
        LocalDate de = inicio != null ? inicio : ate.minusDays(120);
        if (ate.isBefore(de)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à inicial.");
        }
        return marmitaRepository.findByDataBetweenOrderByDataDesc(de, ate).stream()
                .map(marmitaMapper::paraResponse).toList();
    }

    @Transactional(readOnly = true)
    public MarmitaDiaResponse obter(Long id) {
        return marmitaMapper.paraResponse(carregar(id));
    }

    /** Publicação de hoje para o site (vazio quando não publicada). */
    @Transactional(readOnly = true)
    public Optional<MarmitaDiaResponse.Publica> publicacaoDeHoje() {
        return marmitaRepository.findByData(propriedades.hoje())
                .filter(m -> m.getStatus() != Status.PREPARACAO && m.getPublicacao() != null)
                .map(this::publica);
    }

    // ------------------------------------------------------------ Edição

    /** Cria o cardápio de uma data (alimentos fixos + alimentos copiados de outro cardápio, se informado). */
    @Transactional
    public MarmitaDiaResponse criar(MarmitaDiaRequest.Criacao dados) {
        sessaoService.exigirAdmin();
        if (marmitaRepository.existsByData(dados.data())) {
            throw new ConflitoException("Já existe um cardápio cadastrado para essa data.");
        }
        MarmitaDia nova = new MarmitaDia();
        nova.setData(dados.data());
        MarmitaDia origem = dados.copiarDeId() == null ? null : carregar(dados.copiarDeId());

        BigDecimal valor = dados.valorNormal();
        if (valor == null && origem != null) {
            valor = origem.getValorNormal();
        }
        if (valor == null) {
            valor = marmitaRepository.findFirstByDataLessThanOrderByDataDesc(dados.data())
                    .map(MarmitaDia::getValorNormal)
                    .or(() -> produtoRepository.findByCodigo(CODIGO_PRODUTO_PADRAO).map(Produto::getPreco))
                    .orElse(VALOR_PADRAO);
        }
        nova.setValorNormal(NormalizacaoUtil.dinheiro(valor));
        produtoRepository.findByCodigo(CODIGO_PRODUTO_PADRAO).ifPresent(p -> nova.setProdutoId(p.getId()));

        int ordem = 0;
        for (String fixo : ALIMENTOS_FIXOS) {
            nova.adicionarItem(item(fixo, Categoria.ACOMPANHAMENTO, true, true, null, ordem++));
        }
        if (origem != null) {
            nova.setProdutoId(origem.getProdutoId() != null ? origem.getProdutoId() : nova.getProdutoId());
            nova.setPromocaoAtiva(origem.getPromocaoAtiva());
            nova.setQuantidadeMinimaPromocao(origem.getQuantidadeMinimaPromocao());
            nova.setValorPromocional(origem.getValorPromocional());
            for (MarmitaDiaItem copia : origem.getItens()) {
                if (!Boolean.TRUE.equals(copia.getFixo())) {
                    nova.adicionarItem(item(copia.getNome(), copia.getCategoria(), false, true,
                            copia.getDescricao(), ordem++));
                }
            }
        }
        return marmitaMapper.paraResponse(marmitaRepository.save(nova));
    }

    /** Salva o rascunho (dados e alimentos). Cardápio publicado continua publicado até nova publicação. */
    @Transactional
    public MarmitaDiaResponse salvar(Long id, MarmitaDiaRequest dados) {
        sessaoService.exigirAdmin();
        MarmitaDia marmita = carregarParaEdicao(id);
        validarValores(dados.valorNormal(), Boolean.TRUE.equals(dados.promocaoAtiva()),
                dados.quantidadeMinimaPromocao(), dados.valorPromocional());

        String titulo = NormalizacaoUtil.textoOuNulo(dados.titulo());
        marmita.setTitulo(titulo != null ? titulo : "Marmita do Dia");
        marmita.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        marmita.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
        marmita.setValorNormal(NormalizacaoUtil.dinheiro(dados.valorNormal()));
        marmita.setPromocaoAtiva(Boolean.TRUE.equals(dados.promocaoAtiva()));
        if (dados.quantidadeMinimaPromocao() != null) {
            marmita.setQuantidadeMinimaPromocao(dados.quantidadeMinimaPromocao());
        }
        if (dados.valorPromocional() != null) {
            marmita.setValorPromocional(NormalizacaoUtil.dinheiro(dados.valorPromocional()));
        }
        if (dados.produtoId() != null) {
            produtoRepository.findById(dados.produtoId())
                    .orElseThrow(() -> RecursoNaoEncontradoException.de("Produto", dados.produtoId()));
            marmita.setProdutoId(dados.produtoId());
        }

        Set<String> nomes = new HashSet<>();
        List<MarmitaDiaItem> novos = new ArrayList<>();
        int ordem = 0;
        for (MarmitaDiaRequest.Item dado : dados.itens()) {
            String nome = NormalizacaoUtil.textoOuNulo(dado.nome());
            if (nome == null) {
                throw new RegraNegocioException("Informe o nome de todos os alimentos.");
            }
            if (!nomes.add(nome.toLowerCase(Locale.ROOT))) {
                throw new RegraNegocioException("O alimento \"" + nome + "\" está repetido.");
            }
            novos.add(item(nome, dado.categoria() == null ? Categoria.ACOMPANHAMENTO : dado.categoria(),
                    Boolean.TRUE.equals(dado.fixo()), dado.disponivel() == null || dado.disponivel(),
                    NormalizacaoUtil.textoOuNulo(dado.descricao()), ordem++));
        }
        marmita.getItens().clear();
        marmitaRepository.saveAndFlush(marmita);
        novos.forEach(marmita::adicionarItem);
        return marmitaMapper.paraResponse(marmitaRepository.save(marmita));
    }

    /** Publica (ou republica) o cardápio: snapshot + produto + promoção do dia. */
    @Transactional
    public MarmitaDiaResponse publicar(Long id) {
        sessaoService.exigirAdmin();
        MarmitaDia marmita = carregarParaEdicao(id);
        validarValores(marmita.getValorNormal(), Boolean.TRUE.equals(marmita.getPromocaoAtiva()),
                marmita.getQuantidadeMinimaPromocao(), marmita.getValorPromocional());
        List<MarmitaDiaItem> disponiveis = marmita.getItens().stream()
                .filter(i -> Boolean.TRUE.equals(i.getDisponivel())).toList();
        if (disponiveis.isEmpty()) {
            throw new RegraNegocioException("Ative pelo menos um alimento antes de publicar.");
        }

        Produto produto = produtoVendido(marmita);
        OffsetDateTime agora = OffsetDateTime.now();

        // Promoção do dia (ativo = FALSE de propósito: ver comentário da migração V016)
        Promocao promocao = marmita.getPromocaoId() == null ? new Promocao()
                : promocaoRepository.findById(marmita.getPromocaoId()).orElseGet(Promocao::new);
        promocao.setNome("Marmita do Dia " + marmita.getData().format(DATA_BR));
        promocao.setDescricao("Condições do cardápio diário publicado (gerada automaticamente pela Marmita do Dia).");
        promocao.setTipoPromocao(Promocao.TipoPromocao.MARMITA_QUANTIDADE);
        promocao.setQuantidadeMinima(marmita.getQuantidadeMinimaPromocao());
        promocao.setPrecoPromocional(marmita.getValorPromocional());
        promocao.setDataInicio(marmita.getData());
        promocao.setDataFim(marmita.getData());
        promocao.setAtivo(false);
        promocao = promocaoRepository.save(promocao);
        marmita.setPromocaoId(promocao.getId());

        // Produto vendido: preço normal do dia; disponível quando o cardápio é de hoje
        produto.setPreco(marmita.getValorNormal());
        produto.setParticipaPromocaoMarmita(true);
        if (marmita.getData().equals(propriedades.hoje())) {
            produto.setAtivo(true);
            produto.setDisponivel(true);
        }
        produtoRepository.save(produto);

        Map<String, Object> snapshot = new LinkedHashMap<>();
        snapshot.put("data", marmita.getData().toString());
        snapshot.put("titulo", marmita.getTitulo());
        snapshot.put("valorNormal", marmita.getValorNormal());
        snapshot.put("promocaoAtiva", Boolean.TRUE.equals(marmita.getPromocaoAtiva()));
        snapshot.put("quantidadeMinimaPromocao", marmita.getQuantidadeMinimaPromocao());
        snapshot.put("valorPromocional", marmita.getValorPromocional());
        snapshot.put("observacoes", marmita.getObservacoes() == null ? "" : marmita.getObservacoes());
        snapshot.put("produtoId", produto.getId());
        snapshot.put("itens", disponiveis.stream().map(i -> {
            Map<String, Object> linha = new LinkedHashMap<>();
            linha.put("id", i.getId());
            linha.put("nome", i.getNome());
            linha.put("categoria", i.getCategoria().name());
            linha.put("fixo", Boolean.TRUE.equals(i.getFixo()));
            linha.put("disponivel", true);
            return linha;
        }).toList());
        snapshot.put("publicadoEm", agora.toString());

        marmita.setProdutoId(produto.getId());
        marmita.setPublicacao(objectMapper.valueToTree(snapshot));
        marmita.setPublicadoEm(agora);
        marmita.setStatus(Status.PUBLICADO);
        return marmitaMapper.paraResponse(marmitaRepository.save(marmita));
    }

    @Transactional
    public MarmitaDiaResponse encerrar(Long id) {
        sessaoService.exigirAdmin();
        MarmitaDia marmita = carregarParaEdicao(id);
        if (marmita.getStatus() != Status.PUBLICADO) {
            throw new RegraNegocioException("Somente cardápios publicados podem ser encerrados.");
        }
        marmita.setStatus(Status.ENCERRADO);
        marmita.setEncerradoEm(OffsetDateTime.now());
        if (marmita.getData().equals(propriedades.hoje()) && marmita.getProdutoId() != null) {
            produtoRepository.findById(marmita.getProdutoId()).ifPresent(p -> {
                p.setDisponivel(false);
                produtoRepository.save(p);
            });
        }
        return marmitaMapper.paraResponse(marmitaRepository.save(marmita));
    }

    // ------------------------------------------------------------ Auxiliares

    private MarmitaDiaResponse.Publica publica(MarmitaDia m) {
        JsonNode pub = m.getPublicacao();
        Produto produto = m.getProdutoId() == null ? null : produtoRepository.findById(m.getProdutoId()).orElse(null);
        List<MarmitaDiaResponse.ItemPublico> itens = new ArrayList<>();
        pub.path("itens").forEach(i -> itens.add(
                new MarmitaDiaResponse.ItemPublico(i.path("nome").asText(), i.path("categoria").asText())));
        boolean disponivel = m.getStatus() == Status.PUBLICADO && produto != null
                && Boolean.TRUE.equals(produto.getAtivo()) && Boolean.TRUE.equals(produto.getDisponivel());
        return new MarmitaDiaResponse.Publica(m.getData(), pub.path("titulo").asText(m.getTitulo()),
                m.getStatus().name(), pub.path("valorNormal").decimalValue(),
                pub.path("promocaoAtiva").asBoolean(false), pub.path("quantidadeMinimaPromocao").asInt(2),
                pub.path("valorPromocional").decimalValue(), pub.path("observacoes").asText(""),
                produto == null ? null : produto.getId(), produto == null ? null : produto.getCodigo(),
                disponivel, itens);
    }

    private Produto produtoVendido(MarmitaDia marmita) {
        if (marmita.getProdutoId() != null) {
            return produtoRepository.findById(marmita.getProdutoId())
                    .orElseThrow(() -> RecursoNaoEncontradoException.de("Produto", marmita.getProdutoId()));
        }
        return produtoRepository.findByCodigo(CODIGO_PRODUTO_PADRAO)
                .orElseThrow(() -> new RegraNegocioException("Cadastre o produto da Marmita do Dia (código "
                        + CODIGO_PRODUTO_PADRAO + ") ou vincule um produto ao cardápio antes de publicar."));
    }

    private static void validarValores(BigDecimal normal, boolean promocao, Integer quantidade, BigDecimal promocional) {
        if (normal == null || normal.signum() <= 0) {
            throw new RegraNegocioException("Informe um valor normal maior que zero.");
        }
        if (promocao) {
            if (quantidade == null || quantidade < 2) {
                throw new RegraNegocioException("A promoção deve exigir pelo menos duas marmitas.");
            }
            if (promocional == null || promocional.signum() <= 0 || promocional.compareTo(normal) >= 0) {
                throw new RegraNegocioException("O valor promocional deve ser maior que zero e menor que o valor normal.");
            }
        }
    }

    private static MarmitaDiaItem item(String nome, Categoria categoria, boolean fixo, boolean disponivel,
            String descricao, int ordem) {
        MarmitaDiaItem item = new MarmitaDiaItem();
        item.setNome(nome);
        item.setCategoria(categoria);
        item.setFixo(fixo);
        item.setDisponivel(disponivel);
        item.setDescricao(descricao);
        item.setOrdem(ordem);
        return item;
    }

    private MarmitaDia carregarParaEdicao(Long id) {
        MarmitaDia marmita = marmitaRepository.buscarComBloqueio(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Cardápio da marmita", id));
        if (marmita.getStatus() == Status.ENCERRADO) {
            throw new RegraNegocioException("Este cardápio está encerrado e não pode ser alterado.");
        }
        return marmita;
    }

    private MarmitaDia carregar(Long id) {
        return marmitaRepository.findById(id)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Cardápio da marmita", id));
    }
}
