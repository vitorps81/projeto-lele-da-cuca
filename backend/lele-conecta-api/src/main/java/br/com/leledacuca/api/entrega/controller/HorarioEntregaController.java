package br.com.leledacuca.api.entrega.controller;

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

import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.entrega.dto.HorarioEntregaRequest;
import br.com.leledacuca.api.entrega.dto.HorarioEntregaResponse;
import br.com.leledacuca.api.entrega.service.HorarioEntregaService;
import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.Valid;

@RestController
public class HorarioEntregaController {

    private final HorarioEntregaService horarioService;
    private final AppProperties propriedades;

    public HorarioEntregaController(HorarioEntregaService horarioService, AppProperties propriedades) {
        this.horarioService = horarioService;
        this.propriedades = propriedades;
    }

    /** Faixas disponíveis para o checkout de hoje (regras do cliente aplicadas). */
    @GetMapping("/api/publico/entregas/disponibilidade")
    public List<HorarioEntregaResponse.Disponibilidade> disponibilidadePublica(
            @RequestParam(required = false) Periodo periodo) {
        return horarioService.disponibilidade(propriedades.hoje(), periodo, true);
    }

    /** Ocupação das faixas em qualquer data (visão da loja). */
    @GetMapping("/api/admin/entregas/disponibilidade")
    public List<HorarioEntregaResponse.Disponibilidade> disponibilidade(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
            @RequestParam(required = false) Periodo periodo) {
        return horarioService.disponibilidade(data != null ? data : propriedades.hoje(), periodo, false);
    }

    @GetMapping("/api/admin/horarios-entrega")
    public List<HorarioEntregaResponse> listar() {
        return horarioService.listar();
    }

    @PostMapping("/api/admin/horarios-entrega")
    @ResponseStatus(HttpStatus.CREATED)
    public HorarioEntregaResponse criar(@Valid @RequestBody HorarioEntregaRequest dados) {
        return horarioService.criar(dados);
    }

    @PutMapping("/api/admin/horarios-entrega/{id}")
    public HorarioEntregaResponse atualizar(@PathVariable Long id, @Valid @RequestBody HorarioEntregaRequest dados) {
        return horarioService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/horarios-entrega/{id}/ativo")
    public HorarioEntregaResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return horarioService.alterarAtivo(id, ativo);
    }
}
