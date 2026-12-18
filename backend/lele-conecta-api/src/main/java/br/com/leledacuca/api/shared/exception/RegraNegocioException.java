package br.com.leledacuca.api.shared.exception;

import org.springframework.http.HttpStatus;

/** Violação de regra de negócio. Padrão: HTTP 422. */
public class RegraNegocioException extends RuntimeException {

    private final HttpStatus status;

    public RegraNegocioException(String mensagem) {
        this(HttpStatus.UNPROCESSABLE_ENTITY, mensagem);
    }

    public RegraNegocioException(HttpStatus status, String mensagem) {
        super(mensagem);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
