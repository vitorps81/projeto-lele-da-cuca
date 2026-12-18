package br.com.leledacuca.api.financeiro.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.financeiro.dto.FormaPagamentoRequest;
import br.com.leledacuca.api.financeiro.dto.FormaPagamentoResponse;
import br.com.leledacuca.api.financeiro.service.FormaPagamentoService;
import jakarta.validation.Valid;

@RestController
public class FormaPagamentoController {

    private final FormaPagamentoService formaService;

    public FormaPagamentoController(FormaPagamentoService formaService) {
        this.formaService = formaService;
    }

    @GetMapping("/api/publico/formas-pagamento")
    public List<FormaPagamentoResponse> listarPublicas() {
        return formaService.listarPublicas();
    }

    @GetMapping("/api/admin/formas-pagamento")
    public List<FormaPagamentoResponse> listar() {
        return formaService.listar();
    }

    @PutMapping("/api/admin/formas-pagamento/{id}")
    public FormaPagamentoResponse atualizar(@PathVariable Long id, @Valid @RequestBody FormaPagamentoRequest dados) {
        return formaService.atualizar(id, dados);
    }
}
