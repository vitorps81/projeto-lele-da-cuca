package br.com.leledacuca.api.pedido.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse.Janela;
import br.com.leledacuca.api.administracao.entity.CanalVenda;
import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.administracao.service.CanalVendaService;
import br.com.leledacuca.api.administracao.service.ConfiguracaoLojaService;
import br.com.leledacuca.api.administracao.service.HorarioFuncionamentoService;
import br.com.leledacuca.api.cardapio.entity.Produto;
import br.com.leledacuca.api.cardapio.entity.Promocao;
import br.com.leledacuca.api.cardapio.service.ProdutoService;
import br.com.leledacuca.api.cardapio.service.PromocaoService;
import br.com.leledacuca.api.cliente.entity.Cliente;
import br.com.leledacuca.api.cliente.entity.Endereco;
import br.com.leledacuca.api.cliente.service.ClienteService;
import br.com.leledacuca.api.cliente.service.EnderecoService;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.entrega.dto.EntregaRequest;
import br.com.leledacuca.api.entrega.dto.EntregaResponse;
import br.com.leledacuca.api.entrega.entity.Entrega;
import br.com.leledacuca.api.entrega.entity.Entrega.TipoEntrega;
import br.com.leledacuca.api.entrega.entity.HorarioEntrega;
import br.com.leledacuca.api.entrega.mapper.EntregaMapper;
import br.com.leledacuca.api.entrega.repository.EntregaRepository;
import br.com.leledacuca.api.entrega.service.HorarioEntregaService;
import br.com.leledacuca.api.entrega.service.TaxaEntregaService;
import br.com.leledacuca.api.financeiro.entity.Pagamento;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;
import br.com.leledacuca.api.financeiro.repository.PagamentoRepository;
import br.com.leledacuca.api.financeiro.repository.FormaPagamentoRepository;
import br.com.leledacuca.api.financeiro.entity.FormaPagamento;
import br.com.leledacuca.api.financeiro.repository.EstornoPagamentoRepository;
import br.com.leledacuca.api.pedido.dto.PedidoRequest;
import br.com.leledacuca.api.pedido.dto.PedidoResponse;
import br.com.leledacuca.api.pedido.entity.HistoricoAlteracaoPedido;
import br.com.leledacuca.api.pedido.entity.HistoricoAlteracaoPedido.TipoAlteracao;
import br.com.leledacuca.api.pedido.entity.HistoricoStatusPedido;
import br.com.leledacuca.api.pedido.entity.HistoricoStatusPedido.Origem;
import br.com.leledacuca.api.pedido.entity.ItemPedido;
import br.com.leledacuca.api.pedido.entity.Pedido;
import br.com.leledacuca.api.pedido.entity.Pedido.Status;
import br.com.leledacuca.api.pedido.entity.Pedido.TipoAtendimento;
import br.com.leledacuca.api.pedido.event.PedidoEvent;
import br.com.leledacuca.api.pedido.mapper.PedidoMapper;
import br.com.leledacuca.api.pedido.repository.HistoricoAlteracaoPedidoRepository;
import br.com.leledacuca.api.pedido.repository.HistoricoStatusPedidoRepository;
import br.com.leledacuca.api.pedido.repository.PedidoRepository;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado;
import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.HashUtil;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Regras centrais de pedidos (AT-05, AT-06, AT-07, AT-08, AT-09, AT-10, AT-20):
 * - criação com pedido, itens, totais, entrega, vaga e histórico na MESMA transação;
 * - idempotência por UUID + hash SHA-256 do payload;
 * - validação conjunta de canal, modalidade, horário, produto e entrega;
 * - transições de status com histórico; cancelamento motivado; nada é excluído;
 * - edição de itens antes de PRONTO e de endereço/faixa antes da saída, com revalidação.
 */
@Service
public class PedidoService {

    private static final Map<Status, Set<Status>> TRANSICOES = new EnumMap<>(Status.class);

    static {
        TRANSICOES.put(Status.PENDENTE, EnumSet.of(Status.EM_PREPARO, Status.CANCELADO));
        TRANSICOES.put(Status.EM_PREPARO, EnumSet.of(Status.PRONTO, Status.CANCELADO));
        TRANSICOES.put(Status.PRONTO, EnumSet.of(Status.SAIU_PARA_ENTREGA, Status.CONCLUIDO, Status.CANCELADO));
        // Depois da saída não há cancelamento: a vaga da faixa continua consumida (AT-09).
        TRANSICOES.put(Status.SAIU_PARA_ENTREGA, EnumSet.of(Status.CONCLUIDO, Status.ENTREGA_NAO_REALIZADA));
        TRANSICOES.put(Status.CONCLUIDO, EnumSet.noneOf(Status.class));
        TRANSICOES.put(Status.CANCELADO, EnumSet.noneOf(Status.class));
        // Nova tentativa preserva a faixa original e a primeira saída.
        TRANSICOES.put(Status.ENTREGA_NAO_REALIZADA, EnumSet.of(Status.SAIU_PARA_ENTREGA));
    }

    private static final Set<Status> ANTES_DA_SAIDA = EnumSet.of(Status.PENDENTE, Status.EM_PREPARO, Status.PRONTO);
    private static final Set<Status> ANTES_DE_PRONTO = EnumSet.of(Status.PENDENTE, Status.EM_PREPARO);

    private final PedidoRepository pedidoRepository;
    private final PagamentoRepository pagamentoRepository;
    private final FormaPagamentoRepository formaPagamentoRepository;
    private final EstornoPagamentoRepository estornoRepository;
    private final HistoricoStatusPedidoRepository historicoStatusRepository;
    private final HistoricoAlteracaoPedidoRepository historicoAlteracaoRepository;
    private final EntregaRepository entregaRepository;
    private final PedidoMapper pedidoMapper;
    private final EntregaMapper entregaMapper;
    private final CanalVendaService canalVendaService;
    private final ConfiguracaoLojaService configuracaoLojaService;
    private final HorarioFuncionamentoService horarioFuncionamentoService;
    private final HorarioEntregaService horarioEntregaService;
    private final TaxaEntregaService taxaEntregaService;
    private final ProdutoService produtoService;
    private final PromocaoService promocaoService;
    private final ClienteService clienteService;
    private final EnderecoService enderecoService;
    private final SessaoService sessaoService;
    private final ApplicationEventPublisher eventos;
    private final ObjectMapper objectMapper;
    private final AppProperties propriedades;

    public PedidoService(PedidoRepository pedidoRepository,
            PagamentoRepository pagamentoRepository,
            FormaPagamentoRepository formaPagamentoRepository,
            EstornoPagamentoRepository estornoRepository,
            HistoricoStatusPedidoRepository historicoStatusRepository,
            HistoricoAlteracaoPedidoRepository historicoAlteracaoRepository,
            EntregaRepository entregaRepository,
            PedidoMapper pedidoMapper,
            EntregaMapper entregaMapper,
            CanalVendaService canalVendaService,
            ConfiguracaoLojaService configuracaoLojaService,
            HorarioFuncionamentoService horarioFuncionamentoService,
            HorarioEntregaService horarioEntregaService,
            TaxaEntregaService taxaEntregaService,
            ProdutoService produtoService,
            PromocaoService promocaoService,
            ClienteService clienteService,
            EnderecoService enderecoService,
            SessaoService sessaoService,
            ApplicationEventPublisher eventos,
            ObjectMapper objectMapper,
            AppProperties propriedades) {
        this.pedidoRepository = pedidoRepository;
        this.pagamentoRepository = pagamentoRepository;
        this.formaPagamentoRepository = formaPagamentoRepository;
        this.estornoRepository = estornoRepository;
        this.historicoStatusRepository = historicoStatusRepository;
        this.historicoAlteracaoRepository = historicoAlteracaoRepository;
        this.entregaRepository = entregaRepository;
        this.pedidoMapper = pedidoMapper;
        this.entregaMapper = entregaMapper;
        this.canalVendaService = canalVendaService;
        this.configuracaoLojaService = configuracaoLojaService;
        this.horarioFuncionamentoService = horarioFuncionamentoService;
        this.horarioEntregaService = horarioEntregaService;
        this.taxaEntregaService = taxaEntregaService;
        this.produtoService = produtoService;
        this.promocaoService = promocaoService;
        this.clienteService = clienteService;
        this.enderecoService = enderecoService;
        this.sessaoService = sessaoService;
        this.eventos = eventos;
        this.objectMapper = objectMapper;
        this.propriedades = propriedades;
    }

    // =================================================================== Criação

    /** Checkout do Web Site App (com ou sem conta). Exige Idempotency-Key. */
    @Transactional
    public PedidoResponse criarPeloSite(PedidoRequest dados, UUID chaveIdempotencia) {
        if (chaveIdempotencia == null) {
            throw new RegraNegocioException(HttpStatus.BAD_REQUEST,
                    "Envie o cabeçalho Idempotency-Key (UUID) para criar o pedido.");
        }
        CanalVenda canal = canalVendaService.carregarPorCodigo(CanalVenda.WEB);
        UsuarioAutenticado cliente = sessaoService.usuarioAtual().filter(UsuarioAutenticado::cliente).orElse(null);
        return criar(dados, canal, cliente, chaveIdempotencia);
    }

    /** Registro pela loja: LOJ (balcão/telefone/WhatsApp) ou pedidos recebidos no iFood/99Food. */
    @Transactional
    public PedidoResponse criarPelaLoja(PedidoRequest dados, UUID chaveIdempotencia) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        String codigoCanal = dados.canal() == null || dados.canal().isBlank()
                ? CanalVenda.LOJA
                : dados.canal().trim().toUpperCase(Locale.ROOT);
        if (CanalVenda.WEB.equals(codigoCanal)) {
            throw new RegraNegocioException("Pedidos WEB são feitos pelos clientes no Web Site App.");
        }
        return criar(dados, canalVendaService.carregarPorCodigo(codigoCanal), admin, chaveIdempotencia);
    }

    private PedidoResponse criar(PedidoRequest dados, CanalVenda canal, UsuarioAutenticado ator, UUID chave) {
        boolean pelaLoja = ator != null && ator.admin();

        // AT-05: idempotência (mesma chave + mesmo conteúdo = mesma resposta; conteúdo diferente = conflito)
        String hash = null;
        if (chave != null) {
            pedidoRepository.bloquearChaveIdempotencia(chave);
            hash = hashRequisicao(canal.getCodigo(), ator, dados);
            Optional<Pedido> existente = pedidoRepository.findByChaveIdempotencia(chave);
            if (existente.isPresent()) {
                if (!hash.equals(existente.get().getRequisicaoHash())) {
                    throw new ConflitoException("Esta chave de idempotência já foi usada com outro conteúdo.");
                }
                String tokenExistente = null;
                if (CanalVenda.WEB.equals(canal.getCodigo())) {
                    String tokenGerado = gerarTokenAcompanhamento(chave, hash);
                    if (HashUtil.iguais(HashUtil.sha256Hex(tokenGerado),
                            existente.get().getTokenAcompanhamentoHash())) {
                        tokenExistente = tokenGerado;
                    }
                }
                return detalhe(existente.get(), tokenExistente);
                            }
        }

        // AT-20: canal, modalidade e horário validados em conjunto
        if (!Boolean.TRUE.equals(canal.getAtivo())) {
            throw new RegraNegocioException("O canal " + canal.getNome() + " está desativado.");
        }
        if (canal.proprio() && !Boolean.TRUE.equals(canal.getAceitaPedidos())) {
            throw new RegraNegocioException("O canal " + canal.getNome() + " não está recebendo pedidos no momento.");
        }
        ZonedDateTime agora = propriedades.agora();
        LocalDate hoje = agora.toLocalDate();
        ConfiguracaoLoja config = configuracaoLojaService.carregar();
        validarModalidade(canal, dados.tipoAtendimento(), config);
        validarFuncionamento(canal, dados.periodo(), hoje, agora.toLocalTime());

        String codigoExterno = null;
        if (canal.plataforma()) {
            codigoExterno = NormalizacaoUtil.textoOuNulo(dados.codigoExterno());
            if (codigoExterno == null) {
                throw new RegraNegocioException("Informe o código do pedido na plataforma.");
            }
            if (pedidoRepository.existsByCanalVendaIdAndCodigoExterno(canal.getId(), codigoExterno)) {
                throw new ConflitoException("Este pedido da plataforma já foi registrado.");
            }
        }

        // Cliente: conta logada, cliente escolhido pela loja ou apenas nome/telefone
        Cliente cliente = null;
        if (ator != null && ator.cliente()) {
            cliente = clienteService.carregarAtivo(ator.id());
        } else if (pelaLoja && dados.clienteId() != null) {
            cliente = clienteService.carregarAtivo(dados.clienteId());
        }
        String nome = NormalizacaoUtil.textoOuNulo(dados.nomeCliente());
        String telefone = NormalizacaoUtil.somenteDigitos(dados.telefoneCliente());
        if (cliente != null) {
            nome = nome != null ? nome : cliente.getNome();
            telefone = telefone != null ? telefone : cliente.getTelefone();
        }
        if (nome == null) {
            throw new RegraNegocioException("Informe o nome do cliente.");
        }
        if (telefone != null && !NormalizacaoUtil.telefoneValido(telefone)) {
            throw new RegraNegocioException("Informe um telefone válido com DDD.");
        }
        Long clienteId = cliente == null ? null : cliente.getId();

        // Itens e promoção (somente canais próprios)
        List<CalculadoraPedido.ItemEntrada> entradas = montarItens(dados.itens(), canal, dados.periodo(), Map.of());
        CalculadoraPedido.Promocao promocao = canal.proprio()
                ? promocaoService.marmitaVigente(hoje).map(PedidoService::paraCalculo).orElse(null)
                : null;

        // Entrega: própria (faixa + taxa por distância) ou logística da plataforma
        Pedido pedido = new Pedido();
        pedido.setContextoPromocional(
        promocao == null ? null : objectMapper.valueToTree(promocao));
        Entrega entrega = null;
        BigDecimal taxa = BigDecimal.ZERO;
        if (dados.tipoAtendimento() == TipoAtendimento.ENTREGA) {
            entrega = new Entrega();
            pedido.setDataEntrega(hoje);
            if (canal.proprio()) {
                entrega.setTipoEntrega(TipoEntrega.PROPRIA);
                preencherEntregaPropria(entrega, dados.entrega(), clienteId, nome, telefone);
                taxa = taxaEntregaService.calcular(entrega.getDistanciaKm()).valorTaxa();
                if (dados.horarioEntregaId() == null) {
                    throw new RegraNegocioException("Escolha a faixa de horário da entrega.");
                }
                // Bloqueio transacional da faixa + verificação de capacidade
                pedido.setHorarioEntrega(
                        horarioEntregaService.reservarVaga(dados.horarioEntregaId(), hoje, dados.periodo(), true));
            } else {
                entrega.setTipoEntrega(TipoEntrega.PLATAFORMA);
                preencherEntregaPlataforma(entrega, dados.entrega(), nome, telefone);
            }
        } else if (dados.horarioEntregaId() != null) {
            throw new RegraNegocioException("Faixa de horário só se aplica a pedidos de entrega.");
        }

        CalculadoraPedido.Resultado calculo = CalculadoraPedido.calcular(entradas, promocao,
                pelaLoja ? dados.desconto() : null, taxa);
        if (CanalVenda.WEB.equals(canal.getCodigo()) && calculo.subtotal().compareTo(config.getPedidoMinimo()) < 0) {
            throw new RegraNegocioException("O pedido mínimo é de R$ " + config.getPedidoMinimo() + ".");
        }

        pedido.setCodigo(pedidoRepository.proximoCodigo(canal.getCodigo()));
        pedido.setCanalVenda(canal);
        pedido.setCodigoExterno(codigoExterno);
        pedido.setClienteId(clienteId);
        pedido.setNomeCliente(nome);
        pedido.setTelefoneCliente(telefone);
        pedido.setTipoAtendimento(dados.tipoAtendimento());
        pedido.setPeriodoAtendimento(dados.periodo());
        pedido.setStatus(Status.PENDENTE);
        pedido.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
        pedido.setChaveIdempotencia(chave);
        pedido.setRequisicaoHash(hash);
        aplicarCalculo(pedido, calculo);

        String token = null;
        if (CanalVenda.WEB.equals(canal.getCodigo())) {
            token = gerarTokenAcompanhamento(chave, hash);
            pedido.setTokenAcompanhamentoHash(HashUtil.sha256Hex(token));
        }

        pedido = pedidoRepository.save(pedido);
        if (entrega != null) {
            entrega.setPedidoId(pedido.getId());
            entregaRepository.save(entrega);
        }
        registrarStatus(pedido, null, Status.PENDENTE, pelaLoja ? Origem.ADMINISTRADOR : Origem.CLIENTE, ator,
                pelaLoja ? "Pedido registrado pela loja" : "Pedido realizado pelo site");
        registrarPagamentoNaEntrega(pedido, dados.pagamento(), chave, hash);
        publicar(pedido, PedidoEvent.Tipo.CRIADO);
        return detalhe(pedido, token);
    }

    // =================================================================== Consultas

    @Transactional(readOnly = true)
    public PedidoResponse obterPelaLoja(Long id) {
        return detalhe(carregar(id), null);
    }

    @Transactional(readOnly = true)
    public PaginaResponse<PedidoResponse.Resumo> pesquisar(String canal, Status status, LocalDate inicio,
            LocalDate fim, String busca, Pageable pageable) {
        LocalDate de = inicio != null ? inicio : propriedades.hoje();
        LocalDate ate = fim != null ? fim : de;
        if (ate.isBefore(de)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à inicial.");
        }
        ZoneId zona = propriedades.zona();
        String termo = busca == null ? "" : busca.trim().toLowerCase(Locale.ROOT);
        String codigoCanal = canal == null ? "" : canal.trim().toUpperCase(Locale.ROOT);
        return PaginaResponse.de(pedidoRepository.pesquisar(codigoCanal, status,
                de.atStartOfDay(zona).toOffsetDateTime(), ate.plusDays(1).atStartOfDay(zona).toOffsetDateTime(),
                termo, pageable), pedidoMapper::paraResumo);
    }

    /**
     * Pedidos completos de um período (máx. 93 dias) com itens, entrega e resumo financeiro.
     * Usado pelas telas de Pedidos, Histórico, Relatórios e Canais do Sistema da Loja.
     */
    @Transactional(readOnly = true)
    public List<PedidoResponse.Detalhado> listarDetalhados(LocalDate inicio, LocalDate fim, String canal) {
        sessaoService.exigirAdmin();
        LocalDate ate = fim != null ? fim : propriedades.hoje();
        LocalDate de = inicio != null ? inicio : ate.minusDays(30);
        if (ate.isBefore(de)) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à inicial.");
        }
        if (de.plusDays(93).isBefore(ate)) {
            throw new RegraNegocioException("Consulte no máximo 93 dias por vez.");
        }
        ZoneId zona = propriedades.zona();
        String codigoCanal = canal == null ? "" : canal.trim().toUpperCase(Locale.ROOT);
        List<Pedido> pedidos = pedidoRepository.listarDetalhados(de.atStartOfDay(zona).toOffsetDateTime(),
                ate.plusDays(1).atStartOfDay(zona).toOffsetDateTime(), codigoCanal);
        if (pedidos.isEmpty()) {
            return List.of();
        }
        List<Long> ids = pedidos.stream().map(Pedido::getId).toList();
        Map<Long, EntregaResponse> entregas = new HashMap<>();
        entregaRepository.findByPedidoIdIn(ids).forEach(e -> entregas.put(e.getPedidoId(), entregaMapper.paraResponse(e)));
        Map<Long, List<Pagamento>> pagamentos = new HashMap<>();
        pagamentoRepository.listarDosPedidos(ids)
                .forEach(pg -> pagamentos.computeIfAbsent(pg.getPedidoId(), k -> new ArrayList<>()).add(pg));
        Map<Long, BigDecimal> estornados = new HashMap<>();
        for (Object[] linha : estornoRepository.somarConfirmadosPorPedidos(ids)) {
            estornados.put((Long) linha[0], (BigDecimal) linha[1]);
        }
        List<PedidoResponse.Detalhado> resultado = new ArrayList<>();
        for (Pedido pedido : pedidos) {
            List<Pagamento> lista = pagamentos.getOrDefault(pedido.getId(), List.of());
            BigDecimal recebido = lista.stream().filter(pg -> pg.getStatus().recebido()).map(Pagamento::getValor)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal pendente = lista.stream().filter(pg -> pg.getStatus() == Pagamento.Status.PENDENTE)
                    .map(Pagamento::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal estornado = estornados.getOrDefault(pedido.getId(), BigDecimal.ZERO);
            BigDecimal liquido = recebido.subtract(estornado);
            String situacao;
            if (pedido.getStatus() == Status.CANCELADO) {
                situacao = liquido.signum() > 0 ? "REEMBOLSO_PENDENTE" : "SEM_COBRANCA";
            } else if (liquido.compareTo(pedido.getValorTotal()) >= 0) {
                situacao = "PAGO";
            } else if (liquido.signum() > 0) {
                situacao = "PARCIAL";
            } else {
                situacao = "EM_ABERTO";
            }
            List<PedidoResponse.PagamentoResumido> resumidos = lista.stream()
                    .map(pg -> new PedidoResponse.PagamentoResumido(pg.getId(), pg.getFormaPagamento().getCodigo(),
                            pg.getFormaPagamento().getNome(), pg.getValor(), pg.getStatus().name(), pg.getTrocoPara(),
                            pg.getValorTroco()))
                    .toList();
            resultado.add(new PedidoResponse.Detalhado(
                    pedidoMapper.paraResponse(pedido, entregas.get(pedido.getId()), null, null),
                    new PedidoResponse.ResumoPagamento(situacao, recebido, estornado, pendente, resumidos)));
        }
        return resultado;
    }

    @Transactional(readOnly = true)
    public List<PedidoResponse.HistoricoAlteracao> historicoAlteracoes(Long id) {
        carregar(id);
        return historicoAlteracaoRepository.findByPedidoIdOrderByCriadoEmAscIdAsc(id).stream()
                .map(pedidoMapper::paraHistoricoAlteracao)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaginaResponse<PedidoResponse.Resumo> listarDoCliente(Pageable pageable) {
        Long clienteId = sessaoService.exigirCliente().id();
        return PaginaResponse.de(pedidoRepository.listarDoCliente(clienteId, pageable), pedidoMapper::paraResumo);
    }

    @Transactional(readOnly = true)
    public PedidoResponse obterDoCliente(Long id) {
        Long clienteId = sessaoService.exigirCliente().id();
        Pedido pedido = carregar(id);
        if (!clienteId.equals(pedido.getClienteId())) {
            throw RecursoNaoEncontradoException.de("Pedido", id);
        }
        return detalhe(pedido, null);
    }

    /** Acompanhamento público pelo token devolvido na criação (sem GPS). */
    @Transactional(readOnly = true)
    public PedidoResponse.Acompanhamento acompanhar(String token) {
        if (token == null || token.isBlank() || token.length() > 100) {
            throw new RecursoNaoEncontradoException("Pedido não encontrado.");
        }
        Pedido pedido = pedidoRepository.findByTokenAcompanhamentoHash(HashUtil.sha256Hex(token.trim()))
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
        return pedidoMapper.paraAcompanhamento(pedido,
                historicoStatusRepository.findByPedidoIdOrderByCriadoEmAscIdAsc(pedido.getId()));
    }

    // =================================================================== Status e cancelamento

    @Transactional
    public PedidoResponse alterarStatus(Long id, PedidoRequest.AlterarStatus dados) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);
        if (dados.status() == Status.CANCELADO) {
            return cancelar(pedido, dados.motivo(), Origem.ADMINISTRADOR, admin);
        }
        transicionar(pedido, dados.status(), Origem.ADMINISTRADOR, admin, NormalizacaoUtil.textoOuNulo(dados.observacao()));
        return detalhe(pedido, null);
    }

    @Transactional
    public PedidoResponse alterarStatusEntrega(Long id, Status novo, String observacao) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);

        if (!pedido.entregaPropria()) {
            throw new RegraNegocioException("Esta operação é exclusiva de entregas próprias.");
        }

        if (novo != Status.SAIU_PARA_ENTREGA
                && novo != Status.CONCLUIDO
                && novo != Status.ENTREGA_NAO_REALIZADA) {
            throw new RegraNegocioException("Status inválido para a operação de entrega.");
        }

        transicionar(pedido, novo, Origem.ADMINISTRADOR, admin,
                NormalizacaoUtil.textoOuNulo(observacao));

        return detalhe(pedido, null);
    }

    @Transactional
    public PedidoResponse registrarNovaTentativa(Long id, String observacao) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);

        if (!pedido.entregaPropria()) {
            throw new RegraNegocioException("A nova tentativa é exclusiva de entregas próprias.");
        }
        if (pedido.getStatus() != Status.ENTREGA_NAO_REALIZADA) {
            throw new RegraNegocioException("O pedido não possui uma entrega não realizada.");
        }

        transicionar(pedido, Status.SAIU_PARA_ENTREGA, Origem.ADMINISTRADOR, admin,
                NormalizacaoUtil.textoOuNulo(observacao));

        return detalhe(pedido, null);
    }

    @Transactional
    public PedidoResponse cancelarPelaLoja(Long id, String motivo) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        return cancelar(carregarComBloqueio(id), motivo, Origem.ADMINISTRADOR, admin);
    }

    /** O cliente só cancela o próprio pedido enquanto ainda está PENDENTE. */
    @Transactional
    public PedidoResponse cancelarPeloCliente(Long id, String motivo) {
        UsuarioAutenticado cliente = sessaoService.exigirCliente();
        Pedido pedido = carregarComBloqueio(id);
        if (!cliente.id().equals(pedido.getClienteId())) {
            throw RecursoNaoEncontradoException.de("Pedido", id);
        }
        if (pedido.getStatus() != Status.PENDENTE) {
            throw new RegraNegocioException("O pedido já está em preparo. Fale com a loja para cancelar.");
        }
        return cancelar(pedido, motivo, Origem.CLIENTE, cliente);
    }

    /**
     * Cancelamento motivado. Antes da saída, a vaga da faixa volta a ficar disponível (AT-09).
     * Pagamentos não são estornados aqui: estorno é uma operação financeira separada (AT-13).
     */
    private PedidoResponse cancelar(Pedido pedido, String motivo, Origem origem, UsuarioAutenticado ator) {
        String motivoLimpo = NormalizacaoUtil.textoOuNulo(motivo);
        if (motivoLimpo == null) {
            throw new RegraNegocioException("Informe o motivo do cancelamento.");
        }
        validarTransicao(pedido, Status.CANCELADO);
        Status anterior = pedido.getStatus();
        pedido.setStatus(Status.CANCELADO);
        pedido.setMotivoCancelamento(motivoLimpo);
        OffsetDateTime agora = OffsetDateTime.now();
        pedido.setCanceladoEm(agora);
        pedido.setFinalizadoEm(agora);
        pedidoRepository.save(pedido);
        registrarStatus(pedido, anterior, Status.CANCELADO, origem, ator, motivoLimpo);
        publicar(pedido, PedidoEvent.Tipo.STATUS_ALTERADO);
        return detalhe(pedido, null);
    }

    private void transicionar(Pedido pedido, Status novo, Origem origem,
            UsuarioAutenticado ator, String observacao) {
        validarTransicao(pedido, novo);

        Status anterior = pedido.getStatus();
        OffsetDateTime agora = OffsetDateTime.now();
        String observacaoLimpa = NormalizacaoUtil.textoOuNulo(observacao);

        if (observacaoLimpa != null && observacaoLimpa.length() > 500) {
            throw new RegraNegocioException("A observação deve possuir até 500 caracteres.");
        }

        boolean novaTentativa = anterior == Status.ENTREGA_NAO_REALIZADA
                && novo == Status.SAIU_PARA_ENTREGA;

        if ((novaTentativa || novo == Status.ENTREGA_NAO_REALIZADA)
                && observacaoLimpa == null) {
            throw new RegraNegocioException("Informe a justificativa da operação de entrega.");
        }

        if (novo == Status.SAIU_PARA_ENTREGA) {
            Entrega entrega = entregaDo(pedido);

            if (entrega.getSaiuParaEntregaEm() == null) {
                entrega.setSaiuParaEntregaEm(agora);
            }

            entregaRepository.save(entrega);
        }

        if (novo == Status.CONCLUIDO && pedido.entregaPropria()) {
            Entrega entrega = entregaDo(pedido);
            entrega.setEntregueEm(agora);
            entregaRepository.save(entrega);
        }

        if (novo.finalizado()) {
            pedido.setFinalizadoEm(agora);
        } else {
            pedido.setFinalizadoEm(null);
        }

        pedido.setStatus(novo);
        pedidoRepository.save(pedido);
        registrarStatus(pedido, anterior, novo, origem, ator, observacaoLimpa);
        publicar(pedido, PedidoEvent.Tipo.STATUS_ALTERADO);
    }

    private void validarTransicao(Pedido pedido, Status novo) {
        Status atual = pedido.getStatus();
        if (atual == novo) {
            throw new RegraNegocioException("O pedido já está com o status " + novo + ".");
        }
        if (!TRANSICOES.get(atual).contains(novo)) {
            throw new RegraNegocioException("Não é possível mudar o pedido de " + atual + " para " + novo + ".");
        }
        if (novo == Status.SAIU_PARA_ENTREGA && !pedido.entregaPropria()) {
            throw new RegraNegocioException("Apenas entregas próprias registram saída para entrega.");
        }
        if (atual == Status.PRONTO && novo == Status.CONCLUIDO && pedido.entregaPropria()) {
            throw new RegraNegocioException("Registre a saída para entrega antes de concluir o pedido.");
        }
    }

    // =================================================================== Edições

    /** Edição de itens antes de PRONTO, preservando condições promocionais originais (AT-06). */
    @Transactional
    public PedidoResponse alterarItens(Long id, PedidoRequest.AlterarItens dados) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);
        if (!ANTES_DE_PRONTO.contains(pedido.getStatus())) {
            throw new RegraNegocioException("Os itens só podem ser alterados antes de o pedido ficar pronto.");
        }
        String antes = json(resumoItens(pedido));
        
        // Produtos existentes preservam nome, preço e elegibilidade históricos.
        Map<Long, ItemPedido> itensOriginais = new HashMap<>();
        pedido.getItens().forEach(i -> itensOriginais.putIfAbsent(i.getProdutoId(), i));

        List<CalculadoraPedido.ItemEntrada> entradas = montarItens(
                dados.itens(),
                pedido.getCanalVenda(),
                pedido.getPeriodoAtendimento(),
                itensOriginais);
        BigDecimal desconto = dados.desconto() != null ? dados.desconto() : pedido.getDesconto();
        CalculadoraPedido.Resultado calculo = CalculadoraPedido.calcular(entradas, promocaoDoPedido(pedido), desconto,
                pedido.getTaxaEntrega());
        validarCompromissoFinanceiro(pedido, calculo.valorTotal());

        aplicarCalculo(pedido, calculo);
        pedidoRepository.save(pedido);
        registrarAlteracao(pedido, TipoAlteracao.RECALCULO_VALORES, antes, json(resumoItens(pedido)), dados.motivo(), admin);
        publicar(pedido, PedidoEvent.Tipo.ALTERADO);
        return detalhe(pedido, null);
    }

    /** Reagendamento atômico da faixa antes da saída (AT-10). */
    @Transactional
    public PedidoResponse reagendar(Long id, PedidoRequest.Reagendamento dados) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);
        if (!pedido.entregaPropria() || pedido.getHorarioEntrega() == null) {
            throw new RegraNegocioException("Somente entregas próprias possuem faixa de horário.");
        }
        exigirAntesDaSaida(pedido);
        Long faixaAtual = pedido.getHorarioEntrega().getId();
        if (faixaAtual.equals(dados.horarioEntregaId())) {
            throw new RegraNegocioException("O pedido já está nesta faixa.");
        }
        Map<String, Object> antes = faixa(pedido);
        HorarioEntrega nova = horarioEntregaService.reservarReagendamento(faixaAtual, dados.horarioEntregaId(),
                pedido.getDataEntrega(), pedido.getPeriodoAtendimento(), false);
        pedido.setHorarioEntrega(nova);
        pedidoRepository.save(pedido);
        registrarAlteracao(pedido, TipoAlteracao.ALTERACAO_HORARIO, json(antes), json(faixa(pedido)), dados.motivo(), admin);
        publicar(pedido, PedidoEvent.Tipo.ALTERADO);
        return detalhe(pedido, null);
    }

    /** Troca de endereço antes da saída, com revalidação da distância e da taxa. */
    @Transactional
    public PedidoResponse alterarEndereco(Long id, PedidoRequest.AlterarEndereco dados) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Pedido pedido = carregarComBloqueio(id);
        if (pedido.getTipoAtendimento() != TipoAtendimento.ENTREGA) {
            throw new RegraNegocioException("O pedido não é de entrega.");
        }
        exigirAntesDaSaida(pedido);
        Entrega entrega = entregaDo(pedido);
        String antes = json(resumoEntrega(entrega, pedido));
        if (pedido.entregaPropria()) {
            preencherEntregaPropria(entrega, dados.entrega(), pedido.getClienteId(), pedido.getNomeCliente(),
                    pedido.getTelefoneCliente());
            BigDecimal taxa = taxaEntregaService.calcular(entrega.getDistanciaKm()).valorTaxa();
            BigDecimal novoTotal = pedido.getSubtotal().subtract(pedido.getDesconto()).add(taxa);
            validarCompromissoFinanceiro(pedido, novoTotal);

            pedido.setTaxaEntrega(taxa);
            pedido.setValorTotal(novoTotal);
        } else {
            preencherEntregaPlataforma(entrega, dados.entrega(), pedido.getNomeCliente(), pedido.getTelefoneCliente());
        }
        entregaRepository.save(entrega);
        pedidoRepository.save(pedido);
        registrarAlteracao(pedido, TipoAlteracao.ALTERACAO_ENDERECO, antes, json(resumoEntrega(entrega, pedido)), dados.motivo(),
                admin);
        publicar(pedido, PedidoEvent.Tipo.ALTERADO);
        return detalhe(pedido, null);
    }

    // =================================================================== Uso por outros módulos

    public Pedido carregar(Long id) {
        return pedidoRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Pedido", id));
    }

    public Pedido carregarComBloqueio(Long id) {
        return pedidoRepository.buscarComBloqueio(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Pedido", id));
    }

    public void publicar(Pedido pedido, PedidoEvent.Tipo tipo) {
        eventos.publishEvent(new PedidoEvent(pedido.getId(), pedido.getCodigo(), pedido.getCanalVenda().getCodigo(),
                pedido.getStatus().name(), tipo, OffsetDateTime.now()));
    }

    // =================================================================== Validações e montagem

    private void validarModalidade(CanalVenda canal, TipoAtendimento tipo, ConfiguracaoLoja config) {
        switch (tipo) {
            case CONSUMO_LOCAL -> {
                if (!CanalVenda.LOJA.equals(canal.getCodigo())) {
                    throw new RegraNegocioException("Consumo no local só é registrado pela loja.");
                }
                if (!Boolean.TRUE.equals(config.getAceitaConsumoLocal())) {
                    throw new RegraNegocioException("Consumo no local está desativado.");
                }
            }
            case RETIRADA -> {
                if (canal.proprio() && !Boolean.TRUE.equals(config.getAceitaRetiradas())) {
                    throw new RegraNegocioException("Retirada na loja está desativada.");
                }
            }
            case ENTREGA -> {
                if (canal.proprio() && !Boolean.TRUE.equals(config.getAceitaEntregas())) {
                    throw new RegraNegocioException("Entregas estão desativadas no momento.");
                }
            }
        }
    }

    /**
     * WEB: dentro da janela de pedidos pelo site do período (horário semanal ou exceção).
     * LOJ: o período precisa existir hoje e não ter encerrado (AJ07 - pedido manual antecipado no mesmo dia).
     * Plataformas: o horário é controlado pela própria plataforma.
     * TODO decisão pendente (AJ07): importação histórica autorizada de pedidos de outras datas.
     */
    private void validarFuncionamento(CanalVenda canal, Periodo periodo, LocalDate hoje, LocalTime hora) {
        if (canal.plataforma()) {
            return;
        }
        Janela janela = horarioFuncionamentoService.janelaEfetiva(hoje, periodo)
                .orElseThrow(() -> new RegraNegocioException("A loja não abre no período " + periodo + " hoje."));
        if (CanalVenda.WEB.equals(canal.getCodigo())) {
            if (!janela.aceitaWebEm(hora)) {
                throw new RegraNegocioException(janela.inicioPedidosWeb() == null
                        ? "Este período não recebe pedidos pelo site hoje."
                        : "Pedidos pelo site para o " + periodo + " são aceitos das " + janela.inicioPedidosWeb()
                                + " às " + janela.fimPedidosWeb() + ".");
            }
        } else if (!hora.isBefore(janela.horaFechamento())) {
            throw new RegraNegocioException("O período " + periodo + " já encerrou hoje.");
        }
    }

    /**
     * Produtos existentes preservam seus dados históricos.
     * Novos produtos utilizam as condições atuais do cardápio.
     */
    private List<CalculadoraPedido.ItemEntrada> montarItens(List<PedidoRequest.Item> itens, CanalVenda canal,
            Periodo periodo, Map<Long, ItemPedido> itensPreservados) {

        Map<Long, Produto> produtos = produtoService.carregarMapa(
                itens.stream().map(PedidoRequest.Item::produtoId).toList());

        List<CalculadoraPedido.ItemEntrada> entradas = new ArrayList<>();

        for (PedidoRequest.Item item : itens) {
            Produto produto = produtos.get(item.produtoId());
            ItemPedido original = itensPreservados.get(produto.getId());
            boolean jaEstavaNoPedido = original != null;

            if (!Boolean.TRUE.equals(produto.getAtivo()) && !jaEstavaNoPedido) {
                throw new RegraNegocioException(produto.getNome() + " não está mais no cardápio.");
            }

            if (canal.proprio() && !jaEstavaNoPedido) {
                if (!Boolean.TRUE.equals(produto.getCategoria().getAtivo())) {
                    throw new RegraNegocioException(
                            "A categoria de " + produto.getNome() + " está desativada.");
                }

                if (!Boolean.TRUE.equals(produto.getDisponivel())) {
                    throw new RegraNegocioException(
                            produto.getNome() + " está indisponível no momento.");
                }

                if (!produto.getPeriodoVenda().atende(periodo)) {
                    throw new RegraNegocioException(
                            produto.getNome() + " não é vendido no período " + periodo + ".");
                }
            }

            String nome;
            BigDecimal preco;
            boolean elegivel;

            if (jaEstavaNoPedido) {
                nome = original.getNomeProduto();
                preco = original.getPrecoUnitario();
                elegivel = canal.proprio()
                        && Boolean.TRUE.equals(original.getElegivelPromocaoMarmita());
            } else {
                nome = produto.getNome();
                preco = canal.plataforma() && item.precoUnitario() != null
                        ? item.precoUnitario()
                        : produto.getPreco();

                elegivel = canal.proprio()
                        && Boolean.TRUE.equals(produto.getParticipaPromocaoMarmita());
            }

            entradas.add(new CalculadoraPedido.ItemEntrada(
                    produto.getId(),
                    nome,
                    preco,
                    item.quantidade(),
                    elegivel,
                    NormalizacaoUtil.textoOuNulo(item.observacoes())));
        }

        return entradas;
    }

    /**
     * AT-06: recupera exclusivamente as condições promocionais
     * registradas na criação do pedido.
     */
    private CalculadoraPedido.Promocao promocaoDoPedido(Pedido pedido) {
        if (!pedido.getCanalVenda().proprio()) {
            return null;
        }

        JsonNode contexto = pedido.getContextoPromocional();

        if (contexto == null || contexto.isNull()) {
            return null;
        }

        try {
            return objectMapper.treeToValue(
                    contexto, CalculadoraPedido.Promocao.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                    "Falha ao recuperar as condições promocionais do pedido.", e);
        }
    }

    private void preencherEntregaPropria(Entrega entrega, EntregaRequest dados, Long clienteId, String nome,
            String telefone) {
        if (dados == null) {
            throw new RegraNegocioException("Informe o endereço de entrega.");
        }
        if (dados.enderecoId() != null) {
            if (clienteId == null) {
                throw new RegraNegocioException("Endereço salvo exige cliente identificado.");
            }
            Endereco endereco = enderecoService.carregar(clienteId, dados.enderecoId());
            entrega.setEnderecoId(endereco.getId());
            entrega.setCep(endereco.getCep());
            entrega.setLogradouro(endereco.getLogradouro());
            entrega.setNumero(endereco.getNumero());
            entrega.setComplemento(endereco.getComplemento());
            entrega.setBairro(endereco.getBairro());
            entrega.setCidade(endereco.getCidade());
            entrega.setEstado(endereco.getEstado());
            String referencia = NormalizacaoUtil.textoOuNulo(dados.referencia());
            entrega.setReferencia(referencia != null ? referencia : endereco.getReferencia());
        } else {
            copiarEndereco(entrega, dados);
            if (entrega.getLogradouro() == null || entrega.getNumero() == null || entrega.getBairro() == null
                    || entrega.getCidade() == null || entrega.getEstado() == null) {
                throw new RegraNegocioException("Endereço incompleto: informe rua, número, bairro, cidade e UF.");
            }
        }
        String nomeDestinatario = NormalizacaoUtil.textoOuNulo(dados.nomeDestinatario());
        String telefoneDestinatario = NormalizacaoUtil.somenteDigitos(dados.telefoneDestinatario());
        entrega.setNomeDestinatario(nomeDestinatario != null ? nomeDestinatario : nome);
        entrega.setTelefoneDestinatario(telefoneDestinatario != null ? telefoneDestinatario : telefone);
        if (!NormalizacaoUtil.telefoneValido(entrega.getTelefoneDestinatario())) {
            throw new RegraNegocioException("Telefone com DDD é obrigatório para entrega própria.");
        }
        entrega.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
        if (dados.distanciaKm() == null) {
            throw new RegraNegocioException("Informe a distância de entrega.");
        }
        entrega.setDistanciaKm(NormalizacaoUtil.distancia(dados.distanciaKm()));
    }

    private void preencherEntregaPlataforma(Entrega entrega, EntregaRequest dados, String nome, String telefone) {
        entrega.setNomeDestinatario(nome);
        entrega.setTelefoneDestinatario(telefone);
        entrega.setEnderecoId(null);
        if (dados != null) {
            copiarEndereco(entrega, dados);
            entrega.setObservacoes(NormalizacaoUtil.textoOuNulo(dados.observacoes()));
            String nomeDestinatario = NormalizacaoUtil.textoOuNulo(dados.nomeDestinatario());
            if (nomeDestinatario != null) {
                entrega.setNomeDestinatario(nomeDestinatario);
            }
        }
        entrega.setDistanciaKm(null);
    }

    private static void copiarEndereco(Entrega entrega, EntregaRequest dados) {
        entrega.setEnderecoId(null);
        entrega.setCep(NormalizacaoUtil.somenteDigitos(dados.cep()));
        entrega.setLogradouro(NormalizacaoUtil.textoOuNulo(dados.logradouro()));
        entrega.setNumero(NormalizacaoUtil.textoOuNulo(dados.numero()));
        entrega.setComplemento(NormalizacaoUtil.textoOuNulo(dados.complemento()));
        entrega.setBairro(NormalizacaoUtil.textoOuNulo(dados.bairro()));
        entrega.setCidade(NormalizacaoUtil.textoOuNulo(dados.cidade()));
        entrega.setEstado(NormalizacaoUtil.uf(dados.estado()));
        entrega.setReferencia(NormalizacaoUtil.textoOuNulo(dados.referencia()));
    }

    private void aplicarCalculo(Pedido pedido, CalculadoraPedido.Resultado calculo) {
        pedido.getItens().clear();
        for (CalculadoraPedido.ItemCalculado calculado : calculo.itens()) {
            ItemPedido item = new ItemPedido();
            item.setProdutoId(calculado.produtoId());
            item.setNomeProduto(calculado.nome());
            item.setQuantidade(calculado.quantidade());
            item.setPrecoUnitario(calculado.precoUnitario());
            item.setDescontoUnitario(calculado.descontoUnitario());
            item.setValorTotal(calculado.valorTotal());
            item.setPromocaoId(calculado.promocaoId());
            item.setElegivelPromocaoMarmita(calculado.elegivelMarmita());
            item.setObservacoes(calculado.observacoes());
            pedido.adicionarItem(item);
        }
        pedido.setSubtotal(calculo.subtotal());
        pedido.setDesconto(calculo.desconto());
        pedido.setTaxaEntrega(calculo.taxaEntrega());
        pedido.setValorTotal(calculo.valorTotal());
    }

    private void validarCompromissoFinanceiro(Pedido pedido, BigDecimal novoTotal) {
        Long pedidoId = pedido.getId();

        BigDecimal recebido = pagamentoRepository.somarPorPedido(pedidoId,
                EnumSet.of(Pagamento.Status.PAGO,
                        Pagamento.Status.PARCIALMENTE_ESTORNADO,
                        Pagamento.Status.ESTORNADO));

        BigDecimal estornado = estornoRepository.somarPorPedido(pedidoId,
                EnumSet.of(EstornoPagamento.Status.CONFIRMADO));

        BigDecimal pendente = pagamentoRepository.somarPorPedido(pedidoId,
                EnumSet.of(Pagamento.Status.PENDENTE));

        BigDecimal comprometido = recebido.subtract(estornado).add(pendente);

        if (novoTotal.compareTo(comprometido) < 0) {
            throw new RegraNegocioException(
                    "O novo total não pode ser inferior ao valor comprometido em pagamentos (R$ "
                            + comprometido + ").");
        }
    }

    private void exigirAntesDaSaida(Pedido pedido) {
        if (!ANTES_DA_SAIDA.contains(pedido.getStatus())) {
            throw new RegraNegocioException("Endereço e horário só podem ser alterados antes da saída para entrega.");
        }
    }

    private Entrega entregaDo(Pedido pedido) {
        return entregaRepository.findByPedidoId(pedido.getId())
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Entrega do pedido", pedido.getCodigo()));
    }

    private void registrarStatus(Pedido pedido, Status anterior, Status novo, Origem origem, UsuarioAutenticado ator,
            String observacao) {
        Long usuarioId = ator != null && ator.admin() ? ator.id() : null;
        historicoStatusRepository.save(new HistoricoStatusPedido(pedido.getId(), usuarioId, anterior, novo, origem,
                observacao));
    }

    private void registrarAlteracao(Pedido pedido, TipoAlteracao tipo, String antes, String depois, String motivo,
            UsuarioAutenticado ator) {
        historicoAlteracaoRepository.save(new HistoricoAlteracaoPedido(pedido.getId(),
                ator != null && ator.admin() ? ator.id() : null, tipo, antes, depois,
                NormalizacaoUtil.textoOuNulo(motivo)));
    }

    private PedidoResponse detalhe(Pedido pedido, String token) {
        EntregaResponse entrega = entregaRepository.findByPedidoId(pedido.getId())
                .map(entregaMapper::paraResponse)
                .orElse(null);
        return pedidoMapper.paraResponse(pedido, entrega,
                historicoStatusRepository.findByPedidoIdOrderByCriadoEmAscIdAsc(pedido.getId()), token);
    }

    private Map<String, Object> resumoItens(Pedido pedido) {
        List<Map<String, Object>> itens = new ArrayList<>();
        for (ItemPedido item : pedido.getItens()) {
            Map<String, Object> linha = new LinkedHashMap<>();
            linha.put("produtoId", item.getProdutoId());
            linha.put("nome", item.getNomeProduto());
            linha.put("quantidade", item.getQuantidade());
            linha.put("precoUnitario", item.getPrecoUnitario());
            linha.put("descontoUnitario", item.getDescontoUnitario());
            linha.put("valorTotal", item.getValorTotal());
            linha.put("promocaoId", item.getPromocaoId());
            linha.put("elegivelPromocaoMarmita", item.getElegivelPromocaoMarmita());
            linha.put("observacoes", item.getObservacoes());
            itens.add(linha);
        }
        Map<String, Object> resumo = new LinkedHashMap<>();
        resumo.put("itens", itens);
        resumo.put("subtotal", pedido.getSubtotal());
        resumo.put("desconto", pedido.getDesconto());
        resumo.put("taxaEntrega", pedido.getTaxaEntrega());
        resumo.put("valorTotal", pedido.getValorTotal());
        return resumo;
    }

    private Map<String, Object> resumoEntrega(Entrega entrega, Pedido pedido) {
        Map<String, Object> resumo = new LinkedHashMap<>();
        resumo.put("enderecoId", entrega.getEnderecoId());
        resumo.put("cep", entrega.getCep());
        resumo.put("logradouro", entrega.getLogradouro());
        resumo.put("numero", entrega.getNumero());
        resumo.put("complemento", entrega.getComplemento());
        resumo.put("bairro", entrega.getBairro());
        resumo.put("cidade", entrega.getCidade());
        resumo.put("estado", entrega.getEstado());
        resumo.put("referencia", entrega.getReferencia());
        resumo.put("nomeDestinatario", entrega.getNomeDestinatario());
        resumo.put("telefoneDestinatario", entrega.getTelefoneDestinatario());
        resumo.put("observacoes", entrega.getObservacoes());
        resumo.put("distanciaKm", entrega.getDistanciaKm());
        resumo.put("taxaEntrega", pedido.getTaxaEntrega());
        resumo.put("valorTotal", pedido.getValorTotal());
        return resumo;
    }

    private static Map<String, Object> faixa(Pedido pedido) {
        Map<String, Object> faixa = new LinkedHashMap<>();
        faixa.put("data", String.valueOf(pedido.getDataEntrega()));
        faixa.put("horarioEntregaId", pedido.getHorarioEntrega() == null ? null : pedido.getHorarioEntrega().getId());
        faixa.put("horario", pedido.getHorarioEntrega() == null ? null : pedido.getHorarioEntrega().getHorario().toString());
        return faixa;
    }

    private String gerarTokenAcompanhamento(UUID chave, String hash) {
        String segredo = propriedades.seguranca().hmacSegredo();
        if (segredo == null || segredo.length() < 32) {
            throw new IllegalStateException("Segredo HMAC ausente ou insuficiente.");
        }
        return HashUtil.hmacSha256Hex(segredo, "acompanhamento-pedido:v1:" + chave + ":" + hash);
    }

    /** Pagamento escolhido no site: fica PENDENTE (pago na entrega/retirada e confirmado pela loja). */
    private void registrarPagamentoNaEntrega(Pedido pedido, PedidoRequest.PagamentoNaEntrega dados, UUID chave,
            String hash) {
        if (dados == null) {
            return;
        }
        String codigo = dados.formaPagamento().trim().toUpperCase();
        if (FormaPagamento.PLATAFORMA.equals(codigo)) {
            throw new RegraNegocioException("Forma de pagamento inválida.");
        }
        FormaPagamento forma = formaPagamentoRepository.findByCodigo(codigo)
                .filter(f -> Boolean.TRUE.equals(f.getAtivo()))
                .orElseThrow(() -> new RegraNegocioException("Forma de pagamento indisponível: " + codigo + "."));
        BigDecimal valor = pedido.getValorTotal();
        if (valor.signum() <= 0) {
            return;
        }
        BigDecimal trocoPara = null;
        BigDecimal valorTroco = null;
        if (dados.trocoPara() != null) {
            if (!Boolean.TRUE.equals(forma.getPermiteTroco())) {
                throw new RegraNegocioException("Troco só é permitido para pagamento em dinheiro.");
            }
            trocoPara = NormalizacaoUtil.dinheiro(dados.trocoPara());
            if (trocoPara.compareTo(valor) < 0) {
                throw new RegraNegocioException("O valor para troco deve ser maior ou igual ao total do pedido (R$ "
                        + valor + ").");
            }
            valorTroco = trocoPara.subtract(valor);
        }
        Pagamento pagamento = new Pagamento();
        pagamento.setPedidoId(pedido.getId());
        pagamento.setFormaPagamento(forma);
        pagamento.setValor(valor);
        pagamento.setModalidadePagamento(Pagamento.Modalidade.NO_ATENDIMENTO);
        pagamento.setTrocoPara(trocoPara);
        pagamento.setValorTroco(valorTroco);
        pagamento.setStatus(Pagamento.Status.PENDENTE);
        // Chave própria (derivada da chave do pedido, quando houver) para respeitar a unicidade da tabela
        pagamento.setChaveIdempotencia(chave != null
                ? UUID.nameUUIDFromBytes(("pagamento-entrega|" + chave)
                        .getBytes(java.nio.charset.StandardCharsets.UTF_8))
                : UUID.randomUUID());
        pagamento.setRequisicaoHash(HashUtil.sha256Hex("pagamento-entrega|" + pedido.getId() + "|" + codigo + "|"
                + (hash == null ? "" : hash)));
        pagamento.setObservacoes("Escolhido no pedido: pagar na entrega/retirada");
        pagamentoRepository.save(pagamento);
    }

    private String hashRequisicao(String canal, UsuarioAutenticado ator, PedidoRequest dados) {
        String conta = ator == null ? "anonimo" : ator.chaveConta();
        return HashUtil.sha256Hex(canal + "|" + conta + "|" + json(dados));
    }

    private String json(Object valor) {
        try {
            return objectMapper.writeValueAsString(valor);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Falha ao serializar dados do pedido", e);
        }
    }

    private static CalculadoraPedido.Promocao paraCalculo(Promocao promocao) {
        return new CalculadoraPedido.Promocao(promocao.getId(), promocao.getPrecoPromocional(),
                promocao.getQuantidadeMinima());
    }
}
