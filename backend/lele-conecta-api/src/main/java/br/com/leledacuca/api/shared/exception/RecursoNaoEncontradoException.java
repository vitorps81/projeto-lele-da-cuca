package br.com.leledacuca.api.shared.exception;

/** Recurso inexistente ou não acessível pelo usuário atual (HTTP 404). */
public class RecursoNaoEncontradoException extends RuntimeException {

    public RecursoNaoEncontradoException(String mensagem) {
        super(mensagem);
    }

    public static RecursoNaoEncontradoException de(String recurso, Object id) {
        return new RecursoNaoEncontradoException(recurso + " não encontrado(a): " + id);
    }
}
