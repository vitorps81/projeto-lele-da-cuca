package br.com.leledacuca.api.seguranca.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.seguranca.auth.PinService;
import br.com.leledacuca.api.seguranca.dto.UsuarioRequest;
import br.com.leledacuca.api.seguranca.dto.UsuarioResponse;
import br.com.leledacuca.api.seguranca.service.UsuarioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

/** Perfil da conta administrativa (Sistema da Loja). */
@RestController
@RequestMapping("/api/admin/usuario")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final PinService pinService;

    public UsuarioController(UsuarioService usuarioService, PinService pinService) {
        this.usuarioService = usuarioService;
        this.pinService = pinService;
    }

    @GetMapping
    public UsuarioResponse perfil() {
        return usuarioService.perfil();
    }

    @PutMapping
    public UsuarioResponse atualizar(@Valid @RequestBody UsuarioRequest dados) {
        return usuarioService.atualizarPerfil(dados);
    }

    @PutMapping("/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(@Valid @RequestBody UsuarioRequest.AlterarSenha dados, HttpServletRequest req) {
        usuarioService.alterarSenha(dados, req);
    }

    @PutMapping("/pin")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void definirPin(@Valid @RequestBody UsuarioRequest.DefinirPin dados, HttpServletRequest req) {
        pinService.definirPin(dados.senhaAtual(), dados.pin(), req);
    }
}
