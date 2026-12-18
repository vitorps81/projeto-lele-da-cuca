package br.com.leledacuca.api.seguranca.entity;

import java.time.OffsetDateTime;

/**
 * Comportamento comum dos códigos de seis dígitos (recuperação de senha e verificação de e-mail).
 * O código nunca é salvo: apenas o HMAC (AT-02).
 */
public interface CodigoSeguranca {

    String getTokenHash();

    Integer getTentativas();

    void setTentativas(Integer tentativas);

    OffsetDateTime getExpiraEm();

    OffsetDateTime getCriadoEm();

    void setUtilizadoEm(OffsetDateTime utilizadoEm);

    void setRevogadoEm(OffsetDateTime revogadoEm);
}
