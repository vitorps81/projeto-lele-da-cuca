package br.com.leledacuca.api.financeiro.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.financeiro.dto.RepassePlataformaRequest;
import br.com.leledacuca.api.financeiro.dto.RepassePlataformaResponse;
import br.com.leledacuca.api.financeiro.entity.RepassePlataforma;
import br.com.leledacuca.api.financeiro.service.RepassePlataformaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/repasses")
public class RepassePlataformaController {

    private final RepassePlataformaService repasseService;

    public RepassePlataformaController(RepassePlataformaService repasseService) {
        this.repasseService = repasseService;
    }

    @GetMapping
    public List<RepassePlataformaResponse> listar(@RequestParam(required = false) String canal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return repasseService.listar(canal, inicio, fim);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RepassePlataformaResponse criar(@Valid @RequestBody RepassePlataformaRequest dados) {
        return repasseService.criar(dados);
    }

    @PutMapping("/{id}")
    public RepassePlataformaResponse atualizar(@PathVariable Long id, @Valid @RequestBody RepassePlataformaRequest dados) {
        return repasseService.atualizar(id, dados);
    }

    /** PREVISTO -> RECEBIDO, DIVERGENTE ou CANCELADO. */
    @PatchMapping("/{id}/status")
    public RepassePlataformaResponse alterarStatus(@PathVariable Long id,
            @RequestParam RepassePlataforma.Status status) {
        return repasseService.alterarStatus(id, status);
    }
}
