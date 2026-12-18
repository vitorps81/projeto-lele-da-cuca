package br.com.leledacuca.api.cardapio.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.cardapio.dto.ProdutoRequest;
import br.com.leledacuca.api.cardapio.dto.ProdutoResponse;
import br.com.leledacuca.api.cardapio.service.ProdutoService;
import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import jakarta.validation.Valid;

@RestController
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    // ------------------------------------------------------------ Público

    @GetMapping("/api/publico/cardapio")
    public ProdutoResponse.Cardapio cardapio(@RequestParam(required = false) Periodo periodo) {
        return produtoService.cardapio(periodo);
    }

    @GetMapping("/api/publico/produtos/{id}")
    public ProdutoResponse obterPublico(@PathVariable Long id) {
        return produtoService.obterPublico(id);
    }

    // ------------------------------------------------------------ Loja

    @GetMapping("/api/admin/produtos")
    public PaginaResponse<ProdutoResponse> pesquisar(@RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Boolean ativo,
            @RequestParam(required = false) Boolean disponivel,
            @RequestParam(required = false) String busca,
            @PageableDefault(size = 50, sort = { "ordemExibicao", "nome" }, direction = Sort.Direction.ASC) Pageable pageable) {
        return produtoService.pesquisar(categoriaId, ativo, disponivel, busca, pageable);
    }

    @GetMapping("/api/admin/produtos/{id}")
    public ProdutoResponse obter(@PathVariable Long id) {
        return produtoService.obter(id);
    }

    @PostMapping("/api/admin/produtos")
    @ResponseStatus(HttpStatus.CREATED)
    public ProdutoResponse criar(@Valid @RequestBody ProdutoRequest dados) {
        return produtoService.criar(dados);
    }

    @PutMapping("/api/admin/produtos/{id}")
    public ProdutoResponse atualizar(@PathVariable Long id, @Valid @RequestBody ProdutoRequest dados) {
        return produtoService.atualizar(id, dados);
    }

    @PostMapping("/api/admin/produtos/acoes-em-massa")
    public ProdutoResponse.ResultadoAcaoEmMassa acaoEmMassa(@Valid @RequestBody ProdutoRequest.AcaoEmMassa dados) {
        return produtoService.acaoEmMassa(dados);
    }

    @PutMapping("/api/admin/categorias/{categoriaId}/produtos/ordem")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reordenar(@PathVariable Long categoriaId, @Valid @RequestBody ProdutoRequest.Reordenacao dados) {
        produtoService.reordenar(categoriaId, dados);
    }
}
