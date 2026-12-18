package br.com.leledacuca.api.cliente.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.cliente.dto.ClienteRequest;
import br.com.leledacuca.api.cliente.dto.ClienteResponse;
import br.com.leledacuca.api.cliente.service.ClienteService;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

/**
 * /api/cliente/perfil - conta do próprio cliente (Web Site App).
 * /api/admin/clientes - gestão de clientes pela loja.
 */
@RestController
public class ClienteController {

    private final ClienteService clienteService;

    public ClienteController(ClienteService clienteService) {
        this.clienteService = clienteService;
    }

    // ------------------------------------------------------------ Cliente autenticado

    @GetMapping("/api/cliente/perfil")
    public ClienteResponse perfil() {
        return clienteService.perfilProprio();
    }

    @PutMapping("/api/cliente/perfil")
    public ClienteResponse atualizarPerfil(@Valid @RequestBody ClienteRequest dados) {
        return clienteService.atualizarPerfilProprio(dados);
    }

    @PutMapping("/api/cliente/perfil/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(@Valid @RequestBody ClienteRequest.AlterarSenha dados, HttpServletRequest req) {
        clienteService.alterarSenhaPropria(dados, req);
    }

    @DeleteMapping("/api/cliente/perfil")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void encerrarConta(HttpServletRequest req) {
        clienteService.encerrarPropriaConta(req);
    }

    // ------------------------------------------------------------ Loja

    @GetMapping("/api/admin/clientes")
    public PaginaResponse<ClienteResponse> pesquisar(@RequestParam(required = false) String busca,
            @RequestParam(defaultValue = "true") boolean somenteAtivos,
            @PageableDefault(size = 20, sort = "nome", direction = Sort.Direction.ASC) Pageable pageable) {
        return clienteService.pesquisar(busca, somenteAtivos, pageable);
    }

    @GetMapping("/api/admin/clientes/{id}")
    public ClienteResponse obter(@PathVariable Long id) {
        return clienteService.obter(id);
    }

    @PostMapping("/api/admin/clientes")
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteResponse criar(@Valid @RequestBody ClienteRequest dados) {
        return clienteService.criarManual(dados);
    }

    @PutMapping("/api/admin/clientes/{id}")
    public ClienteResponse atualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequest dados) {
        return clienteService.atualizar(id, dados);
    }

    @PatchMapping("/api/admin/clientes/{id}/ativo")
    public ClienteResponse alterarAtivo(@PathVariable Long id, @RequestParam boolean ativo) {
        return clienteService.alterarAtivo(id, ativo);
    }
}
