package br.com.leledacuca.api.financeiro.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-21 - Estorno (parcial ou total) de um pagamento. Separado do cancelamento do pedido; idempotente. */
@Entity
@Table(name = "estornos_pagamento")
public class EstornoPagamento {

    public enum Status {
        PENDENTE,
        PROCESSANDO,
        CONFIRMADO,
        CANCELADO,
        FALHOU
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pagamento_id", nullable = false)
    private Long pagamentoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "valor", nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Column(name = "motivo", nullable = false, length = 255)
    private String motivo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private Status status;

    @Column(name = "referencia_externa", length = 150)
    private String referenciaExterna;

    @Column(name = "chave_idempotencia", nullable = false)
    private UUID chaveIdempotencia;

    @Column(name = "requisicao_hash", nullable = false, length = 64)
    private String requisicaoHash;

    @CreationTimestamp
    @Column(name = "solicitado_em", nullable = false, updatable = false)
    private OffsetDateTime solicitadoEm;

    @Column(name = "confirmado_em")
    private OffsetDateTime confirmadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public Long getPagamentoId() { return pagamentoId; }
    public void setPagamentoId(Long pagamentoId) { this.pagamentoId = pagamentoId; }
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public String getMotivo() { return motivo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public String getReferenciaExterna() { return referenciaExterna; }
    public void setReferenciaExterna(String referenciaExterna) { this.referenciaExterna = referenciaExterna; }
    public UUID getChaveIdempotencia() { return chaveIdempotencia; }
    public void setChaveIdempotencia(UUID chaveIdempotencia) { this.chaveIdempotencia = chaveIdempotencia; }
    public String getRequisicaoHash() { return requisicaoHash; }
    public void setRequisicaoHash(String requisicaoHash) { this.requisicaoHash = requisicaoHash; }
    public OffsetDateTime getSolicitadoEm() { return solicitadoEm; }
    public OffsetDateTime getConfirmadoEm() { return confirmadoEm; }
    public void setConfirmadoEm(OffsetDateTime confirmadoEm) { this.confirmadoEm = confirmadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
