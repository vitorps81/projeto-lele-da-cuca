package br.com.leledacuca.api.financeiro.controller;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.financeiro.dto.PagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.PagamentoResponse;
import br.com.leledacuca.api.financeiro.service.PagamentoService;
import jakarta.validation.Valid;

@RestController
public class PagamentoController {

    private final PagamentoService pagamentoService;

    public PagamentoController(PagamentoService pagamentoService) {
        this.pagamentoService = pagamentoService;
    }

    /** Pagamentos e situação financeira derivada do pedido. */
    @GetMapping("/api/admin/pedidos/{pedidoId}/pagamentos")
    public PagamentoResponse.SituacaoPedido situacao(@PathVariable Long pedidoId) {
        return pagamentoService.situacao(pedidoId);
    }

    @PostMapping("/api/admin/pedidos/{pedidoId}/pagamentos")
    @ResponseStatus(HttpStatus.CREATED)
    public PagamentoResponse registrar(@PathVariable Long pedidoId,
            @RequestHeader(name = "Idempotency-Key", required = false) UUID chave,
            @Valid @RequestBody PagamentoRequest dados) {
        return pagamentoService.registrar(pedidoId, dados, chave);
    }

    @PostMapping("/api/admin/pagamentos/{id}/confirmar")
    public PagamentoResponse confirmar(@PathVariable Long id) {
        return pagamentoService.confirmar(id);
    }

    @PostMapping("/api/admin/pagamentos/{id}/cancelar")
    public PagamentoResponse cancelar(@PathVariable Long id,
            @Valid @RequestBody(required = false) PagamentoRequest.Cancelamento dados) {
        return pagamentoService.cancelar(id, dados == null ? null : dados.motivo());
    }
}
