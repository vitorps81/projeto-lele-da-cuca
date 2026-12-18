package br.com.leledacuca.api.entrega.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.entrega.dto.TaxaEntregaRequest;
import br.com.leledacuca.api.entrega.dto.TaxaEntregaResponse;
import br.com.leledacuca.api.entrega.service.TaxaEntregaService;
import jakarta.validation.Valid;

@RestController
public class TaxaEntregaController {

    private final TaxaEntregaService taxaService;

    public TaxaEntregaController(TaxaEntregaService taxaService) {
        this.taxaService = taxaService;
    }

    /** Simulação da taxa (o valor definitivo é recalculado no servidor ao criar o pedido). */
    @GetMapping("/api/publico/entregas/taxa")
    public TaxaEntregaResponse.Calculo calcular(@RequestParam BigDecimal distanciaKm) {
        return taxaService.calcular(distanciaKm);
    }

    @GetMapping("/api/admin/taxas-entrega")
    public List<TaxaEntregaResponse> listar(@RequestParam(defaultValue = "false") boolean somenteAtivas) {
        return taxaService.listar(somenteAtivas);
    }

    @PostMapping("/api/admin/taxas-entrega")
    @ResponseStatus(HttpStatus.CREATED)
    public TaxaEntregaResponse criar(@Valid @RequestBody TaxaEntregaRequest dados) {
        return taxaService.criar(dados);
    }

    @PutMapping("/api/admin/taxas-entrega/{id}")
    public TaxaEntregaResponse atualizar(@PathVariable Long id, @Valid @RequestBody TaxaEntregaRequest dados) {
        return taxaService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/taxas-entrega/{id}/ativo")
    public TaxaEntregaResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return taxaService.alterarAtivo(id, ativo);
    }
}
