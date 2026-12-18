package br.com.leledacuca.api.administracao.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.administracao.dto.CanalVendaRequest;
import br.com.leledacuca.api.administracao.dto.CanalVendaResponse;
import br.com.leledacuca.api.administracao.service.CanalVendaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/canais")
public class CanalVendaController {

    private final CanalVendaService canalVendaService;

    public CanalVendaController(CanalVendaService canalVendaService) {
        this.canalVendaService = canalVendaService;
    }

    @GetMapping
    public List<CanalVendaResponse> listar() {
        return canalVendaService.listar();
    }

    @GetMapping("/{id}")
    public CanalVendaResponse obter(@PathVariable Long id) {
        return canalVendaService.obter(id);
    }

    @PutMapping("/{id}")
    public CanalVendaResponse atualizar(@PathVariable Long id, @Valid @RequestBody CanalVendaRequest dados) {
        return canalVendaService.atualizar(id, dados);
    }
}
