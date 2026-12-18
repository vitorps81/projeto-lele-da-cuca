package br.com.leledacuca.api.shared.exception;

/** Conflito com o estado atual (duplicidade, faixa lotada, idempotência divergente) - HTTP 409. */
public class ConflitoException extends RuntimeException {

    public ConflitoException(String mensagem) {
        super(mensagem);
    }
}
