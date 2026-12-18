package br.com.leledacuca.api.financeiro.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.financeiro.dto.CaixaRequest;
import br.com.leledacuca.api.financeiro.dto.CaixaResponse;
import br.com.leledacuca.api.financeiro.service.CaixaService;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/caixas")
public class CaixaController {

    private final CaixaService caixaService;

    public CaixaController(CaixaService caixaService) {
        this.caixaService = caixaService;
    }

    @GetMapping
    public PaginaResponse<CaixaResponse> listar(@PageableDefault(size = 20) Pageable pageable) {
        return caixaService.listar(pageable);
    }

    /** Caixa aberto no momento (204 se não houver). */
    @GetMapping("/atual")
    public ResponseEntity<CaixaResponse> atual() {
        return caixaService.atual().map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}")
    public CaixaResponse obter(@PathVariable Long id) {
        return caixaService.obter(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CaixaResponse abrir(@Valid @RequestBody CaixaRequest dados) {
        return caixaService.abrir(dados);
    }

    @PostMapping("/atual/suprimentos")
    public CaixaResponse suprimento(@Valid @RequestBody CaixaRequest.Movimento dados) {
        return caixaService.suprimento(dados);
    }

    @PostMapping("/atual/sangrias")
    public CaixaResponse sangria(@Valid @RequestBody CaixaRequest.Movimento dados) {
        return caixaService.sangria(dados);
    }

    @PostMapping("/atual/fechamento")
    public CaixaResponse fechar(@Valid @RequestBody CaixaRequest.Fechamento dados) {
        return caixaService.fechar(dados);
    }
}
