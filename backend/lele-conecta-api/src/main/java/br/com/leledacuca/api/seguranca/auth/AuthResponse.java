package br.com.leledacuca.api.seguranca.auth;

import java.time.OffsetDateTime;

/** Contratos de saída da autenticação. */
public final class AuthResponse {

    private AuthResponse() {
    }

    public record Sessao(
            boolean autenticado,
            String tipo,
            Long id,
            String nome,
            String email,
            boolean bloqueada,
            OffsetDateTime expiraEm) {

        public static Sessao anonima() {
            return new Sessao(false, null, null, null, null, false, null);
        }
    }

    public record Csrf(String headerName, String parameterName, String token) {
    }

    public record Mensagem(String mensagem) {
    }
}
