package br.com.leledacuca.api.administracao.controller;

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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoRequest;
import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.administracao.service.HorarioFuncionamentoService;
import jakarta.validation.Valid;

@RestController
public class HorarioFuncionamentoController {

    private final HorarioFuncionamentoService horarioService;

    public HorarioFuncionamentoController(HorarioFuncionamentoService horarioService) {
        this.horarioService = horarioService;
    }

    @GetMapping("/api/publico/horarios-funcionamento")
    public List<HorarioFuncionamentoResponse> listarPublico() {
        return horarioService.listar().stream().filter(HorarioFuncionamentoResponse::ativo).toList();
    }

    /** Janelas efetivas de uma data (considera exceções). */
    @GetMapping("/api/publico/horarios-funcionamento/janelas")
    public List<HorarioFuncionamentoResponse.Janela> janelas(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return horarioService.janelasDoDia(data);
    }

    @GetMapping("/api/admin/horarios-funcionamento")
    public List<HorarioFuncionamentoResponse> listar() {
        return horarioService.listar();
    }

    @PostMapping("/api/admin/horarios-funcionamento")
    @ResponseStatus(HttpStatus.CREATED)
    public HorarioFuncionamentoResponse criar(@Valid @RequestBody HorarioFuncionamentoRequest dados) {
        return horarioService.criar(dados);
    }

    @PutMapping("/api/admin/horarios-funcionamento/{id}")
    public HorarioFuncionamentoResponse atualizar(@PathVariable Long id,
            @Valid @RequestBody HorarioFuncionamentoRequest dados) {
        return horarioService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/horarios-funcionamento/{id}/ativo")
    public HorarioFuncionamentoResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return horarioService.alterarAtivo(id, ativo);
    }
}
