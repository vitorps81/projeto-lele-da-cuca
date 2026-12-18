package br.com.leledacuca.api.entrega.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-17 - Faixa de taxa por distância de rota (faixas ativas não se sobrepõem - AT-11). */
@Entity
@Table(name = "taxas_entrega")
public class TaxaEntrega {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "distancia_minima_km", nullable = false, precision = 6, scale = 3)
    private BigDecimal distanciaMinimaKm;

    @Column(name = "distancia_maxima_km", nullable = false, precision = 6, scale = 3)
    private BigDecimal distanciaMaximaKm;

    @Column(name = "valor_taxa", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTaxa;

    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public BigDecimal getDistanciaMinimaKm() { return distanciaMinimaKm; }
    public void setDistanciaMinimaKm(BigDecimal distanciaMinimaKm) { this.distanciaMinimaKm = distanciaMinimaKm; }
    public BigDecimal getDistanciaMaximaKm() { return distanciaMaximaKm; }
    public void setDistanciaMaximaKm(BigDecimal distanciaMaximaKm) { this.distanciaMaximaKm = distanciaMaximaKm; }
    public BigDecimal getValorTaxa() { return valorTaxa; }
    public void setValorTaxa(BigDecimal valorTaxa) { this.valorTaxa = valorTaxa; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
