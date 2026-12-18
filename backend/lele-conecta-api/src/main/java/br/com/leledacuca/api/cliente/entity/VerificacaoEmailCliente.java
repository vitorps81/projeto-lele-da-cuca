package br.com.leledacuca.api.cliente.entity;

import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;

import br.com.leledacuca.api.seguranca.entity.CodigoSeguranca;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-07 - Códigos de verificação de e-mail de clientes (guardados como HMAC). */
@Entity
@Table(name = "verificacoes_email_clientes")
public class VerificacaoEmailCliente implements CodigoSeguranca {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(name = "token_hash", nullable = false, length = 255)
    private String tokenHash;

    @Column(name = "tentativas", nullable = false)
    private Integer tentativas = 0;

    @Column(name = "expira_em", nullable = false)
    private OffsetDateTime expiraEm;

    @Column(name = "utilizado_em")
    private OffsetDateTime utilizadoEm;

    @Column(name = "revogado_em")
    private OffsetDateTime revogadoEm;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    public Long getId() { return id; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    @Override
    public String getTokenHash() { return tokenHash; }
    public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }
    @Override
    public Integer getTentativas() { return tentativas; }
    @Override
    public void setTentativas(Integer tentativas) { this.tentativas = tentativas; }
    @Override
    public OffsetDateTime getExpiraEm() { return expiraEm; }
    public void setExpiraEm(OffsetDateTime expiraEm) { this.expiraEm = expiraEm; }
    public OffsetDateTime getUtilizadoEm() { return utilizadoEm; }
    @Override
    public void setUtilizadoEm(OffsetDateTime utilizadoEm) { this.utilizadoEm = utilizadoEm; }
    public OffsetDateTime getRevogadoEm() { return revogadoEm; }
    @Override
    public void setRevogadoEm(OffsetDateTime revogadoEm) { this.revogadoEm = revogadoEm; }
    @Override
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
