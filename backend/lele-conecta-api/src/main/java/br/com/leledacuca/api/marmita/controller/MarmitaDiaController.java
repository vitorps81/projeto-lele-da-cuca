package br.com.leledacuca.api.marmita.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.marmita.dto.MarmitaDiaRequest;
import br.com.leledacuca.api.marmita.dto.MarmitaDiaResponse;
import br.com.leledacuca.api.marmita.service.MarmitaDiaService;
import jakarta.validation.Valid;

@RestController
public class MarmitaDiaController {

    private final MarmitaDiaService marmitaService;

    public MarmitaDiaController(MarmitaDiaService marmitaService) {
        this.marmitaService = marmitaService;
    }

    /** Cardápio publicado de hoje (204 quando ainda não publicado). */
    @GetMapping("/api/publico/marmita-do-dia")
    public ResponseEntity<MarmitaDiaResponse.Publica> publicaHoje() {
        return marmitaService.publicacaoDeHoje().map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/api/admin/marmitas")
    public List<MarmitaDiaResponse> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return marmitaService.listar(inicio, fim);
    }

    @GetMapping("/api/admin/marmitas/{id}")
    public MarmitaDiaResponse obter(@PathVariable Long id) {
        return marmitaService.obter(id);
    }

    @PostMapping("/api/admin/marmitas")
    @ResponseStatus(HttpStatus.CREATED)
    public MarmitaDiaResponse criar(@Valid @RequestBody MarmitaDiaRequest.Criacao dados) {
        return marmitaService.criar(dados);
    }

    @PutMapping("/api/admin/marmitas/{id}")
    public MarmitaDiaResponse salvar(@PathVariable Long id, @Valid @RequestBody MarmitaDiaRequest dados) {
        return marmitaService.salvar(id, dados);
    }

    @PostMapping("/api/admin/marmitas/{id}/publicar")
    public MarmitaDiaResponse publicar(@PathVariable Long id) {
        return marmitaService.publicar(id);
    }

    @PostMapping("/api/admin/marmitas/{id}/encerrar")
    public MarmitaDiaResponse encerrar(@PathVariable Long id) {
        return marmitaService.encerrar(id);
    }
}
