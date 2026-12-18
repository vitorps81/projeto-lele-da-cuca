package br.com.leledacuca.api.financeiro.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import br.com.leledacuca.api.administracao.entity.CanalVenda;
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

/** TB-22 - Repasse consolidado de plataforma (iFood/99Food) por período, sem vínculo com pedidos (AT-16). */
@Entity
@Table(name = "repasses_plataformas")
public class RepassePlataforma {

    public enum Status {
        PREVISTO,
        RECEBIDO,
        DIVERGENTE,
        CANCELADO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canal_venda_id", nullable = false)
    private CanalVenda canalVenda;

    @Column(name = "referencia_externa", length = 150)
    private String referenciaExterna;

    @Column(name = "periodo_inicio", nullable = false)
    private LocalDate periodoInicio;

    @Column(name = "periodo_fim", nullable = false)
    private LocalDate periodoFim;

    @Column(name = "valor_bruto", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorBruto;

    @Column(name = "valor_taxas", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTaxas;

    @Column(name = "valor_ajustes", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorAjustes = BigDecimal.ZERO;

    @Column(name = "valor_liquido", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorLiquido;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private Status status;

    @Column(name = "data_prevista")
    private LocalDate dataPrevista;

    @Column(name = "recebido_em")
    private OffsetDateTime recebidoEm;

    @Column(name = "observacoes")
    private String observacoes;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public CanalVenda getCanalVenda() { return canalVenda; }
    public void setCanalVenda(CanalVenda canalVenda) { this.canalVenda = canalVenda; }
    public String getReferenciaExterna() { return referenciaExterna; }
    public void setReferenciaExterna(String referenciaExterna) { this.referenciaExterna = referenciaExterna; }
    public LocalDate getPeriodoInicio() { return periodoInicio; }
    public void setPeriodoInicio(LocalDate periodoInicio) { this.periodoInicio = periodoInicio; }
    public LocalDate getPeriodoFim() { return periodoFim; }
    public void setPeriodoFim(LocalDate periodoFim) { this.periodoFim = periodoFim; }
    public BigDecimal getValorBruto() { return valorBruto; }
    public void setValorBruto(BigDecimal valorBruto) { this.valorBruto = valorBruto; }
    public BigDecimal getValorTaxas() { return valorTaxas; }
    public void setValorTaxas(BigDecimal valorTaxas) { this.valorTaxas = valorTaxas; }
    public BigDecimal getValorAjustes() { return valorAjustes; }
    public void setValorAjustes(BigDecimal valorAjustes) { this.valorAjustes = valorAjustes; }
    public BigDecimal getValorLiquido() { return valorLiquido; }
    public void setValorLiquido(BigDecimal valorLiquido) { this.valorLiquido = valorLiquido; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public LocalDate getDataPrevista() { return dataPrevista; }
    public void setDataPrevista(LocalDate dataPrevista) { this.dataPrevista = dataPrevista; }
    public OffsetDateTime getRecebidoEm() { return recebidoEm; }
    public void setRecebidoEm(OffsetDateTime recebidoEm) { this.recebidoEm = recebidoEm; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
