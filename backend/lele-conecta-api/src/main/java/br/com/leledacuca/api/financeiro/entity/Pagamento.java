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
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** TB-20 - Pagamento de um pedido (pagamentos divididos são vários registros). Idempotente por chave. */
@Entity
@Table(name = "pagamentos")
public class Pagamento {

    public enum Status {
        PENDENTE,
        PAGO,
        CANCELADO,
        RECUSADO,
        PARCIALMENTE_ESTORNADO,
        ESTORNADO;

        /** Pagamentos que representam dinheiro efetivamente recebido. */
        public boolean recebido() {
            return this == PAGO || this == PARCIALMENTE_ESTORNADO || this == ESTORNADO;
        }
    }

    public enum Modalidade {
        NO_ATENDIMENTO,
        ONLINE,
        PLATAFORMA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pedido_id", nullable = false)
    private Long pedidoId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "forma_pagamento_id", nullable = false)
    private FormaPagamento formaPagamento;

    @Column(name = "valor", nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private Status status;

    @Enumerated(EnumType.STRING)
    @Column(name = "modalidade_pagamento", nullable = false, length = 30)
    private Modalidade modalidadePagamento;

    @Column(name = "troco_para", precision = 10, scale = 2)
    private BigDecimal trocoPara;

    @Column(name = "valor_troco", precision = 10, scale = 2)
    private BigDecimal valorTroco;

    @Column(name = "provedor_pagamento", length = 50)
    private String provedorPagamento;

    @Column(name = "referencia_externa", length = 150)
    private String referenciaExterna;

    @Column(name = "chave_idempotencia", nullable = false)
    private UUID chaveIdempotencia;

    @Column(name = "requisicao_hash", nullable = false, length = 64)
    private String requisicaoHash;

    @Column(name = "observacoes")
    private String observacoes;

    @Column(name = "pago_em")
    private OffsetDateTime pagoEm;

    @Column(name = "estornado_em")
    private OffsetDateTime estornadoEm;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public Long getPedidoId() { return pedidoId; }
    public void setPedidoId(Long pedidoId) { this.pedidoId = pedidoId; }
    public FormaPagamento getFormaPagamento() { return formaPagamento; }
    public void setFormaPagamento(FormaPagamento formaPagamento) { this.formaPagamento = formaPagamento; }
    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Modalidade getModalidadePagamento() { return modalidadePagamento; }
    public void setModalidadePagamento(Modalidade modalidadePagamento) { this.modalidadePagamento = modalidadePagamento; }
    public BigDecimal getTrocoPara() { return trocoPara; }
    public void setTrocoPara(BigDecimal trocoPara) { this.trocoPara = trocoPara; }
    public BigDecimal getValorTroco() { return valorTroco; }
    public void setValorTroco(BigDecimal valorTroco) { this.valorTroco = valorTroco; }
    public String getProvedorPagamento() { return provedorPagamento; }
    public void setProvedorPagamento(String provedorPagamento) { this.provedorPagamento = provedorPagamento; }
    public String getReferenciaExterna() { return referenciaExterna; }
    public void setReferenciaExterna(String referenciaExterna) { this.referenciaExterna = referenciaExterna; }
    public UUID getChaveIdempotencia() { return chaveIdempotencia; }
    public void setChaveIdempotencia(UUID chaveIdempotencia) { this.chaveIdempotencia = chaveIdempotencia; }
    public String getRequisicaoHash() { return requisicaoHash; }
    public void setRequisicaoHash(String requisicaoHash) { this.requisicaoHash = requisicaoHash; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public OffsetDateTime getPagoEm() { return pagoEm; }
    public void setPagoEm(OffsetDateTime pagoEm) { this.pagoEm = pagoEm; }
    public OffsetDateTime getEstornadoEm() { return estornadoEm; }
    public void setEstornadoEm(OffsetDateTime estornadoEm) { this.estornadoEm = estornadoEm; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
