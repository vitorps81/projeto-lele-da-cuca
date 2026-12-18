package br.com.leledacuca.api.marmita.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.databind.JsonNode;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/** V016 - Cardápio diário da Marmita do Dia (rascunho, publicação e encerramento). */
@Entity
@Table(name = "marmitas_dia")
public class MarmitaDia {

    public enum Status {
        PREPARACAO,
        PUBLICADO,
        ENCERRADO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data", nullable = false)
    private LocalDate data;

    @Column(name = "produto_id")
    private Long produtoId;

    @Column(name = "promocao_id")
    private Long promocaoId;

    @Column(name = "titulo", nullable = false, length = 150)
    private String titulo = "Marmita do Dia";

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "observacoes")
    private String observacoes;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private Status status = Status.PREPARACAO;

    @Column(name = "valor_normal", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorNormal;

    @Column(name = "promocao_ativa", nullable = false)
    private Boolean promocaoAtiva = false;

    @Column(name = "quantidade_minima_promocao", nullable = false)
    private Integer quantidadeMinimaPromocao = 2;

    @Column(name = "valor_promocional", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorPromocional = new BigDecimal("19.00");

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "publicacao", columnDefinition = "jsonb")
    private JsonNode publicacao;

    @Column(name = "publicado_em")
    private OffsetDateTime publicadoEm;

    @Column(name = "encerrado_em")
    private OffsetDateTime encerradoEm;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    @OneToMany(mappedBy = "marmitaDia", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC, id ASC")
    private List<MarmitaDiaItem> itens = new ArrayList<>();

    public void adicionarItem(MarmitaDiaItem item) {
        item.setMarmitaDia(this);
        itens.add(item);
    }

    public Long getId() { return id; }
    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }
    public Long getProdutoId() { return produtoId; }
    public void setProdutoId(Long produtoId) { this.produtoId = produtoId; }
    public Long getPromocaoId() { return promocaoId; }
    public void setPromocaoId(Long promocaoId) { this.promocaoId = promocaoId; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public BigDecimal getValorNormal() { return valorNormal; }
    public void setValorNormal(BigDecimal valorNormal) { this.valorNormal = valorNormal; }
    public Boolean getPromocaoAtiva() { return promocaoAtiva; }
    public void setPromocaoAtiva(Boolean promocaoAtiva) { this.promocaoAtiva = promocaoAtiva; }
    public Integer getQuantidadeMinimaPromocao() { return quantidadeMinimaPromocao; }
    public void setQuantidadeMinimaPromocao(Integer quantidadeMinimaPromocao) { this.quantidadeMinimaPromocao = quantidadeMinimaPromocao; }
    public BigDecimal getValorPromocional() { return valorPromocional; }
    public void setValorPromocional(BigDecimal valorPromocional) { this.valorPromocional = valorPromocional; }
    public JsonNode getPublicacao() { return publicacao; }
    public void setPublicacao(JsonNode publicacao) { this.publicacao = publicacao; }
    public OffsetDateTime getPublicadoEm() { return publicadoEm; }
    public void setPublicadoEm(OffsetDateTime publicadoEm) { this.publicadoEm = publicadoEm; }
    public OffsetDateTime getEncerradoEm() { return encerradoEm; }
    public void setEncerradoEm(OffsetDateTime encerradoEm) { this.encerradoEm = encerradoEm; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
    public List<MarmitaDiaItem> getItens() { return itens; }
}
