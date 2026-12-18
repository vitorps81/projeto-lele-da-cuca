package br.com.leledacuca.api.cardapio.controller;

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

import br.com.leledacuca.api.cardapio.dto.CategoriaRequest;
import br.com.leledacuca.api.cardapio.dto.CategoriaResponse;
import br.com.leledacuca.api.cardapio.service.CategoriaService;
import jakarta.validation.Valid;

@RestController
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping("/api/publico/categorias")
    public List<CategoriaResponse> listarPublico() {
        return categoriaService.listar(true);
    }

    @GetMapping("/api/admin/categorias")
    public List<CategoriaResponse> listar(@RequestParam(defaultValue = "false") boolean somenteAtivas) {
        return categoriaService.listar(somenteAtivas);
    }

    @GetMapping("/api/admin/categorias/{id}")
    public CategoriaResponse obter(@PathVariable Long id) {
        return categoriaService.obter(id);
    }

    @PostMapping("/api/admin/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaResponse criar(@Valid @RequestBody CategoriaRequest dados) {
        return categoriaService.criar(dados);
    }

    @PutMapping("/api/admin/categorias/{id}")
    public CategoriaResponse atualizar(@PathVariable Long id, @Valid @RequestBody CategoriaRequest dados) {
        return categoriaService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/categorias/{id}/ativo")
    public CategoriaResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return categoriaService.alterarAtivo(id, ativo);
    }

    @PutMapping("/api/admin/categorias/ordem")
    public List<CategoriaResponse> reordenar(@Valid @RequestBody CategoriaRequest.Reordenacao dados) {
        return categoriaService.reordenar(dados);
    }
}
