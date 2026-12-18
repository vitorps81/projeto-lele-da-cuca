package br.com.leledacuca.api.cliente.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Dados do cliente. Usado no cadastro manual pela loja e na edição do perfil.
 * O e-mail só é considerado no cadastro/edição pela loja (o próprio cliente não troca e-mail sem verificação).
 */
public record ClienteRequest(
        @NotBlank @Size(max = 150) String nome,
        @Size(max = 20) String telefone,
        @Email @Size(max = 150) String email) {

    public record AlterarSenha(
            @NotBlank @Size(max = 72) String senhaAtual,
            @NotBlank @Size(min = 8, max = 72) String novaSenha) {
    }
}
