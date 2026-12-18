package br.com.leledacuca.api.marmita.entity;

import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;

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

/** V016 - Alimento do cardápio diário (fixos: arroz e feijão; demais variam por dia). */
@Entity
@Table(name = "marmitas_dia_itens")
public class MarmitaDiaItem {

    public enum Categoria {
        PRINCIPAL,
        ACOMPANHAMENTO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "marmita_dia_id", nullable = false)
    private MarmitaDia marmitaDia;

    @Column(name = "nome", nullable = false, length = 100)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "categoria", nullable = false, length = 30)
    private Categoria categoria = Categoria.ACOMPANHAMENTO;

    @Column(name = "fixo", nullable = false)
    private Boolean fixo = false;

    @Column(name = "disponivel", nullable = false)
    private Boolean disponivel = true;

    @Column(name = "descricao", length = 255)
    private String descricao;

    @Column(name = "ordem", nullable = false)
    private Integer ordem = 0;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    public Long getId() { return id; }
    public MarmitaDia getMarmitaDia() { return marmitaDia; }
    public void setMarmitaDia(MarmitaDia marmitaDia) { this.marmitaDia = marmitaDia; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public Boolean getFixo() { return fixo; }
    public void setFixo(Boolean fixo) { this.fixo = fixo; }
    public Boolean getDisponivel() { return disponivel; }
    public void setDisponivel(Boolean disponivel) { this.disponivel = disponivel; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public Integer getOrdem() { return ordem; }
    public void setOrdem(Integer ordem) { this.ordem = ordem; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
