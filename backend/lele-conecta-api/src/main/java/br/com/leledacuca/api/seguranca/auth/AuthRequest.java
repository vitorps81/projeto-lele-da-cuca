package br.com.leledacuca.api.seguranca.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Contratos de entrada da autenticação. */
public final class AuthRequest {

    private AuthRequest() {
    }

    public record Login(
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(max = 72) String senha) {
    }

    public record CadastroCliente(
            @NotBlank @Size(max = 150) String nome,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(min = 8, max = 72) String senha,
            @Size(max = 20) String telefone) {
    }

    public record SolicitacaoEmail(@NotBlank @Email @Size(max = 150) String email) {
    }

    public record ConfirmarCodigo(
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Pattern(regexp = "\\d{6}", message = "O código deve ter 6 dígitos.") String codigo) {
    }

    public record RedefinirSenha(
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Pattern(regexp = "\\d{6}", message = "O código deve ter 6 dígitos.") String codigo,
            @NotBlank @Size(min = 8, max = 72) String novaSenha) {
    }

    public record Pin(@NotBlank @Pattern(regexp = "\\d{6}", message = "O PIN deve ter 6 dígitos.") String pin) {
    }
}
