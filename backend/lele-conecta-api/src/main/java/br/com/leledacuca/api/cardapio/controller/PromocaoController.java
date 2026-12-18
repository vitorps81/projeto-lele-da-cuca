package br.com.leledacuca.api.cardapio.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.cardapio.dto.PromocaoRequest;
import br.com.leledacuca.api.cardapio.dto.PromocaoResponse;
import br.com.leledacuca.api.cardapio.service.PromocaoService;
import jakarta.validation.Valid;

@RestController
public class PromocaoController {

    private final PromocaoService promocaoService;

    public PromocaoController(PromocaoService promocaoService) {
        this.promocaoService = promocaoService;
    }

    /** Marmita do Dia vigente hoje (204 quando não houver). */
    @GetMapping("/api/publico/promocoes/marmita-do-dia")
    public ResponseEntity<PromocaoResponse> marmitaVigente() {
        return promocaoService.marmitaVigenteHoje()
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/api/admin/promocoes")
    public List<PromocaoResponse> listar() {
        return promocaoService.listar();
    }

    @GetMapping("/api/admin/promocoes/{id}")
    public PromocaoResponse obter(@PathVariable Long id) {
        return promocaoService.obter(id);
    }

    @PostMapping("/api/admin/promocoes")
    @ResponseStatus(HttpStatus.CREATED)
    public PromocaoResponse criar(@Valid @RequestBody PromocaoRequest dados) {
        return promocaoService.criar(dados);
    }

    @PutMapping("/api/admin/promocoes/{id}")
    public PromocaoResponse atualizar(@PathVariable Long id, @Valid @RequestBody PromocaoRequest dados) {
        return promocaoService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/promocoes/{id}/ativo")
    public PromocaoResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return promocaoService.alterarAtivo(id, ativo);
    }
}
