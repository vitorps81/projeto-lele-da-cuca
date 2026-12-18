package br.com.leledacuca.api.seguranca.auth;

import java.io.Serializable;

/** Principal guardado na sessão do servidor. Não contém senha, hash nem PIN. */
public record UsuarioAutenticado(TipoConta tipo, Long id, String nome, String email) implements Serializable {

    public enum TipoConta {
        ADMIN,
        CLIENTE
    }

    public boolean admin() {
        return tipo == TipoConta.ADMIN;
    }

    public boolean cliente() {
        return tipo == TipoConta.CLIENTE;
    }

    /** Chave usada para localizar todas as sessões da conta (invalidação - AT-03). */
    public String chaveConta() {
        return chaveConta(tipo, id);
    }

    public static String chaveConta(TipoConta tipo, Long id) {
        return tipo.name() + ":" + id;
    }
}
