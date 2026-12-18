package br.com.leledacuca.api.administracao.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaRequest;
import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaResponse;
import br.com.leledacuca.api.administracao.service.ConfiguracaoLojaService;
import jakarta.validation.Valid;

@RestController
public class ConfiguracaoLojaController {

    private final ConfiguracaoLojaService configuracaoService;

    public ConfiguracaoLojaController(ConfiguracaoLojaService configuracaoService) {
        this.configuracaoService = configuracaoService;
    }

    /** Dados públicos e situação atual (aberta/fechada, pedidos pelo site) para o Web Site App. */
    @GetMapping("/api/publico/loja")
    public ConfiguracaoLojaResponse.Publica publica() {
        return configuracaoService.publica();
    }

    @GetMapping("/api/admin/configuracoes")
    public ConfiguracaoLojaResponse obter() {
        return configuracaoService.obter();
    }

    @PutMapping("/api/admin/configuracoes")
    public ConfiguracaoLojaResponse atualizar(@Valid @RequestBody ConfiguracaoLojaRequest dados) {
        return configuracaoService.atualizar(dados);
    }
}
