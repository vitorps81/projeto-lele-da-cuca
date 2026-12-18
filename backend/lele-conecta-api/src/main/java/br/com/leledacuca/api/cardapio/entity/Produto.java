package br.com.leledacuca.api.cardapio.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import br.com.leledacuca.api.shared.dominio.Periodo;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;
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
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

/**
 * TB-09 - Produto do cardápio. Ingredientes fixos, sem adicionais.
 * O preço vigente fica aqui; o pedido guarda o preço histórico em itens_pedido.
 */
@Entity
@Table(name = "produtos")
public class Produto {

    public enum PeriodoVenda {
        ALMOCO,
        JANTAR,
        AMBOS;

        public boolean atende(Periodo periodo) {
            return this == AMBOS || name().equals(periodo.name());
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    @Column(name = "codigo", nullable = false, length = 30)
    private String codigo;

    @Column(name = "nome", nullable = false, length = 150)
    private String nome;

    @Column(name = "nome_busca", nullable = false)
    private String nomeBusca;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "preco", nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;

    @Column(name = "imagem_url", length = 500)
    private String imagemUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "periodo_venda", nullable = false, length = 20)
    private PeriodoVenda periodoVenda = PeriodoVenda.AMBOS;

    @Column(name = "disponivel", nullable = false)
    private Boolean disponivel = true;

    @Column(name = "destaque", nullable = false)
    private Boolean destaque = false;

    @Column(name = "participa_promocao_marmita", nullable = false)
    private Boolean participaPromocaoMarmita = false;

    @Column(name = "ordem_exibicao", nullable = false)
    private Integer ordemExibicao = 0;

    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    @PrePersist
    @PreUpdate
    void preencherBusca() {
        this.nomeBusca = NormalizacaoUtil.busca(nome);
    }

    public Long getId() { return id; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getNomeBusca() { return nomeBusca; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
    public String getImagemUrl() { return imagemUrl; }
    public void setImagemUrl(String imagemUrl) { this.imagemUrl = imagemUrl; }
    public PeriodoVenda getPeriodoVenda() { return periodoVenda; }
    public void setPeriodoVenda(PeriodoVenda periodoVenda) { this.periodoVenda = periodoVenda; }
    public Boolean getDisponivel() { return disponivel; }
    public void setDisponivel(Boolean disponivel) { this.disponivel = disponivel; }
    public Boolean getDestaque() { return destaque; }
    public void setDestaque(Boolean destaque) { this.destaque = destaque; }
    public Boolean getParticipaPromocaoMarmita() { return participaPromocaoMarmita; }
    public void setParticipaPromocaoMarmita(Boolean participaPromocaoMarmita) { this.participaPromocaoMarmita = participaPromocaoMarmita; }
    public Integer getOrdemExibicao() { return ordemExibicao; }
    public void setOrdemExibicao(Integer ordemExibicao) { this.ordemExibicao = ordemExibicao; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
