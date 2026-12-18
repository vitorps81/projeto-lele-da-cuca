package br.com.leledacuca.api.financeiro.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.financeiro.dto.EstornoPagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.EstornoPagamentoResponse;
import br.com.leledacuca.api.financeiro.service.EstornoPagamentoService;
import jakarta.validation.Valid;

@RestController
public class EstornoPagamentoController {

    private final EstornoPagamentoService estornoService;

    public EstornoPagamentoController(EstornoPagamentoService estornoService) {
        this.estornoService = estornoService;
    }

    @GetMapping("/api/admin/pagamentos/{pagamentoId}/estornos")
    public List<EstornoPagamentoResponse> listar(@PathVariable Long pagamentoId) {
        return estornoService.listarDoPagamento(pagamentoId);
    }

    @PostMapping("/api/admin/pagamentos/{pagamentoId}/estornos")
    @ResponseStatus(HttpStatus.CREATED)
    public EstornoPagamentoResponse solicitar(@PathVariable Long pagamentoId,
            @RequestHeader(name = "Idempotency-Key", required = false) UUID chave,
            @Valid @RequestBody EstornoPagamentoRequest dados) {
        return estornoService.solicitar(pagamentoId, dados, chave);
    }

    @PostMapping("/api/admin/estornos/{id}/confirmar")
    public EstornoPagamentoResponse confirmar(@PathVariable Long id) {
        return estornoService.confirmar(id);
    }

    @PostMapping("/api/admin/estornos/{id}/cancelar")
    public EstornoPagamentoResponse cancelar(@PathVariable Long id) {
        return estornoService.cancelar(id);
    }
}
