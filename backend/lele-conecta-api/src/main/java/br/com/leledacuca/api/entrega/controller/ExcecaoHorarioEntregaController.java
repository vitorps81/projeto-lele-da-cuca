package br.com.leledacuca.api.entrega.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.entrega.dto.ExcecaoHorarioEntregaRequest;
import br.com.leledacuca.api.entrega.dto.ExcecaoHorarioEntregaResponse;
import br.com.leledacuca.api.entrega.service.ExcecaoHorarioEntregaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/excecoes-horarios-entrega")
public class ExcecaoHorarioEntregaController {

    private final ExcecaoHorarioEntregaService excecaoService;

    public ExcecaoHorarioEntregaController(ExcecaoHorarioEntregaService excecaoService) {
        this.excecaoService = excecaoService;
    }

    @GetMapping
    public List<ExcecaoHorarioEntregaResponse> listar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return excecaoService.listar(inicio, fim);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExcecaoHorarioEntregaResponse criar(@Valid @RequestBody ExcecaoHorarioEntregaRequest dados) {
        return excecaoService.criar(dados);
    }

    @PutMapping("/{id}")
    public ExcecaoHorarioEntregaResponse atualizar(@PathVariable Long id,
            @Valid @RequestBody ExcecaoHorarioEntregaRequest dados) {
        return excecaoService.atualizar(id, dados);
    }
}
