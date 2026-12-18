package br.com.leledacuca.api.seguranca.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Atualização do perfil da conta administrativa (e-mail só muda com nova verificação - não exposto). */
public record UsuarioRequest(
        @NotBlank @Size(max = 100) String nome,
        @Size(max = 20) String telefone) {

    public record AlterarSenha(
            @NotBlank @Size(max = 72) String senhaAtual,
            @NotBlank @Size(min = 10, max = 72) String novaSenha) {
    }

    public record DefinirPin(
            @NotBlank @Size(max = 72) String senhaAtual,
            @NotBlank @Pattern(regexp = "\\d{6}", message = "O PIN deve ter 6 dígitos.") String pin) {
    }
}
