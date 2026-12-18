package br.com.leledacuca.api.administracao.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.administracao.dto.ExcecaoFuncionamentoRequest;
import br.com.leledacuca.api.administracao.dto.ExcecaoFuncionamentoResponse;
import br.com.leledacuca.api.administracao.service.ExcecaoFuncionamentoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/excecoes-funcionamento")
public class ExcecaoFuncionamentoController {

    private final ExcecaoFuncionamentoService excecaoService;

    public ExcecaoFuncionamentoController(ExcecaoFuncionamentoService excecaoService) {
        this.excecaoService = excecaoService;
    }

    @GetMapping
    public List<ExcecaoFuncionamentoResponse> listar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return excecaoService.listar(inicio, fim);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExcecaoFuncionamentoResponse criar(@Valid @RequestBody ExcecaoFuncionamentoRequest dados) {
        return excecaoService.criar(dados);
    }

    @PutMapping("/{id}")
    public ExcecaoFuncionamentoResponse atualizar(@PathVariable Long id,
            @Valid @RequestBody ExcecaoFuncionamentoRequest dados) {
        return excecaoService.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desativar(@PathVariable Long id) {
        excecaoService.desativar(id);
    }
}
