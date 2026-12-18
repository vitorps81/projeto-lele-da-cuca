package br.com.leledacuca.api.cliente.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.cliente.dto.EnderecoRequest;
import br.com.leledacuca.api.cliente.dto.EnderecoResponse;
import br.com.leledacuca.api.cliente.service.EnderecoService;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import jakarta.validation.Valid;

/** Endereços do próprio cliente e gestão de endereços pela loja. */
@RestController
public class EnderecoController {

    private final EnderecoService enderecoService;
    private final SessaoService sessaoService;

    public EnderecoController(EnderecoService enderecoService, SessaoService sessaoService) {
        this.enderecoService = enderecoService;
        this.sessaoService = sessaoService;
    }

    // ------------------------------------------------------------ Cliente autenticado

    @GetMapping("/api/cliente/enderecos")
    public List<EnderecoResponse> listarProprios() {
        return enderecoService.listar(clienteAtual());
    }

    @PostMapping("/api/cliente/enderecos")
    @ResponseStatus(HttpStatus.CREATED)
    public EnderecoResponse criarProprio(@Valid @RequestBody EnderecoRequest dados) {
        return enderecoService.criar(clienteAtual(), dados);
    }

    @PutMapping("/api/cliente/enderecos/{id}")
    public EnderecoResponse atualizarProprio(@PathVariable Long id, @Valid @RequestBody EnderecoRequest dados) {
        return enderecoService.atualizar(clienteAtual(), id, dados);
    }

    @PutMapping("/api/cliente/enderecos/{id}/principal")
    public EnderecoResponse definirPrincipalProprio(@PathVariable Long id) {
        return enderecoService.definirPrincipal(clienteAtual(), id);
    }

    @DeleteMapping("/api/cliente/enderecos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerProprio(@PathVariable Long id) {
        enderecoService.remover(clienteAtual(), id);
    }

    // ------------------------------------------------------------ Loja

    @GetMapping("/api/admin/clientes/{clienteId}/enderecos")
    public List<EnderecoResponse> listar(@PathVariable Long clienteId) {
        return enderecoService.listar(clienteId);
    }

    @PostMapping("/api/admin/clientes/{clienteId}/enderecos")
    @ResponseStatus(HttpStatus.CREATED)
    public EnderecoResponse criar(@PathVariable Long clienteId, @Valid @RequestBody EnderecoRequest dados) {
        return enderecoService.criar(clienteId, dados);
    }

    @PutMapping("/api/admin/clientes/{clienteId}/enderecos/{id}")
    public EnderecoResponse atualizar(@PathVariable Long clienteId, @PathVariable Long id,
            @Valid @RequestBody EnderecoRequest dados) {
        return enderecoService.atualizar(clienteId, id, dados);
    }

    @DeleteMapping("/api/admin/clientes/{clienteId}/enderecos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long clienteId, @PathVariable Long id) {
        enderecoService.remover(clienteId, id);
    }

    private Long clienteAtual() {
        return sessaoService.exigirCliente().id();
    }
}
