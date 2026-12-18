package br.com.leledacuca.api.integracao.mensagem;

/**
 * Porta de saída para envio de e-mail/SMS.
 * TODO dependência externa: definir provedor (e-mail/SMS) e criar a implementação real.
 */
public interface EnvioMensagemGateway {

    void enviarCodigo(String destino, Finalidade finalidade, String codigo);

    enum Finalidade {
        RECUPERACAO_SENHA_ADMIN,
        RECUPERACAO_SENHA_CLIENTE,
        VERIFICACAO_EMAIL_CLIENTE
    }
}
