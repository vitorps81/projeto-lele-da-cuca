package br.com.leledacuca.api.financeiro.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-24 - Movimento do caixa (somente inserção): recebimento, suprimento, sangria ou estorno. */
@Entity
@Table(name = "movimentacoes_caixa")
public class MovimentacaoCaixa {

    public enum Tipo {
        RECEBIMENTO,
        SUPRIMENTO,
        SANGRIA,
        ESTORNO;

        public boolean entrada() {
            return this == RECEBIMENTO || this == SUPRIMENTO;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "caixa_id", nullable = false)
    private Long caixaId;

    @Column(name = "pagamento_id")
    private Long pagamentoId;

    @Column(name = "estorno_pagamento_id")
    private Long estornoPagamentoId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_movimentacao", nullable = false, length = 30)
    private Tipo tipoMovimentacao;

    @Column(name = "valor", nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Column(name = "descricao", length = 255)
    private String descricao;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    public Long getId() { return id; }
    public Long getCaixaId() { return caixaId; }
    public void setCaixaId(Long caixaId) { this.caixaId = caixaId; }
    public Long getPagamentoId() { return pagamentoId; }
    public void setPagamentoId(Long pagamentoId) { this.pagamentoId = pagamentoId; }
    public Long getEstornoPagamentoId() { return estornoPagamentoId; }
    public void setEstornoPagamentoId(Long estornoPagamentoId) { this.estornoPagamentoId = estornoPagamentoId; }
    public Tipo getTipoMovimentacao() { return tipoMovimentacao; }
    public void setTipoMovimentacao(Tipo tipoMovimentacao) { this.tipoMovimentacao = tipoMovimentacao; }
    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
