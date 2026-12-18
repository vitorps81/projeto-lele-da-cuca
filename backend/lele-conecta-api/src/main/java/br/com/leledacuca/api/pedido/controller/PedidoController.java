package br.com.leledacuca.api.pedido.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.pedido.dto.PedidoRequest;
import br.com.leledacuca.api.pedido.dto.PedidoResponse;
import br.com.leledacuca.api.pedido.entity.Pedido.Status;
import br.com.leledacuca.api.pedido.service.PedidoService;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import jakarta.validation.Valid;

/**
 * Pedidos:
 * - /api/publico/pedidos: checkout do Web Site App (com ou sem conta) e acompanhamento por token;
 * - /api/cliente/pedidos: pedidos do cliente autenticado;
 * - /api/admin/pedidos: gestão pela loja.
 * Criação aceita o cabeçalho Idempotency-Key (UUID) — obrigatório no site.
 */
@RestController
public class PedidoController {

    public static final String CABECALHO_IDEMPOTENCIA = "Idempotency-Key";
    public static final String CABECALHO_TOKEN = "X-Acompanhamento-Token";

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    // ------------------------------------------------------------ Público

    @PostMapping("/api/publico/pedidos")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse criarPeloSite(@RequestHeader(name = CABECALHO_IDEMPOTENCIA, required = false) UUID chave,
            @Valid @RequestBody PedidoRequest dados) {
        return pedidoService.criarPeloSite(dados, chave);
    }

    @GetMapping("/api/publico/pedidos/acompanhamento")
    public PedidoResponse.Acompanhamento acompanhar(@RequestHeader(name = CABECALHO_TOKEN) String token) {
        return pedidoService.acompanhar(token);
    }

    // ------------------------------------------------------------ Cliente autenticado

    @PostMapping("/api/cliente/pedidos")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse criarPeloCliente(@RequestHeader(name = CABECALHO_IDEMPOTENCIA, required = false) UUID chave,
            @Valid @RequestBody PedidoRequest dados) {
        return pedidoService.criarPeloSite(dados, chave);
    }

    @GetMapping("/api/cliente/pedidos")
    public PaginaResponse<PedidoResponse.Resumo> listarDoCliente(
            @PageableDefault(size = 10, sort = "criadoEm", direction = Sort.Direction.DESC) Pageable pageable) {
        return pedidoService.listarDoCliente(pageable);
    }

    @GetMapping("/api/cliente/pedidos/{id}")
    public PedidoResponse obterDoCliente(@PathVariable Long id) {
        return pedidoService.obterDoCliente(id);
    }

    @PostMapping("/api/cliente/pedidos/{id}/cancelar")
    public PedidoResponse cancelarPeloCliente(@PathVariable Long id,
            @Valid @RequestBody PedidoRequest.Cancelamento dados) {
        return pedidoService.cancelarPeloCliente(id, dados.motivo());
    }

    // ------------------------------------------------------------ Loja

    @GetMapping("/api/admin/pedidos")
    public PaginaResponse<PedidoResponse.Resumo> pesquisar(
            @RequestParam(required = false) String canal,
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @RequestParam(required = false) String busca,
            @PageableDefault(size = 30, sort = "criadoEm", direction = Sort.Direction.DESC) Pageable pageable) {
        return pedidoService.pesquisar(canal, status, inicio, fim, busca, pageable);
    }

    /** Pedidos completos do período (itens, entrega e pagamentos) - máx. 93 dias. */
    @GetMapping("/api/admin/pedidos/detalhados")
    public List<PedidoResponse.Detalhado> detalhados(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @RequestParam(required = false) String canal) {
        return pedidoService.listarDetalhados(inicio, fim, canal);
    }

    @GetMapping("/api/admin/pedidos/{id}")
    public PedidoResponse obter(@PathVariable Long id) {
        return pedidoService.obterPelaLoja(id);
    }

    @PostMapping("/api/admin/pedidos")
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse criarPelaLoja(@RequestHeader(name = CABECALHO_IDEMPOTENCIA, required = false) UUID chave,
            @Valid @RequestBody PedidoRequest dados) {
        return pedidoService.criarPelaLoja(dados, chave);
    }

    @PatchMapping("/api/admin/pedidos/{id}/status")
    public PedidoResponse alterarStatus(@PathVariable Long id, @Valid @RequestBody PedidoRequest.AlterarStatus dados) {
        return pedidoService.alterarStatus(id, dados);
    }

    @PostMapping("/api/admin/pedidos/{id}/cancelar")
    public PedidoResponse cancelar(@PathVariable Long id, @Valid @RequestBody PedidoRequest.Cancelamento dados) {
        return pedidoService.cancelarPelaLoja(id, dados.motivo());
    }

    @PutMapping("/api/admin/pedidos/{id}/itens")
    public PedidoResponse alterarItens(@PathVariable Long id, @Valid @RequestBody PedidoRequest.AlterarItens dados) {
        return pedidoService.alterarItens(id, dados);
    }

    @PutMapping("/api/admin/pedidos/{id}/horario-entrega")
    public PedidoResponse reagendar(@PathVariable Long id, @Valid @RequestBody PedidoRequest.Reagendamento dados) {
        return pedidoService.reagendar(id, dados);
    }

    @PutMapping("/api/admin/pedidos/{id}/endereco")
    public PedidoResponse alterarEndereco(@PathVariable Long id,
            @Valid @RequestBody PedidoRequest.AlterarEndereco dados) {
        return pedidoService.alterarEndereco(id, dados);
    }

    @GetMapping("/api/admin/pedidos/{id}/alteracoes")
    public List<PedidoResponse.HistoricoAlteracao> alteracoes(@PathVariable Long id) {
        return pedidoService.historicoAlteracoes(id);
    }
}
