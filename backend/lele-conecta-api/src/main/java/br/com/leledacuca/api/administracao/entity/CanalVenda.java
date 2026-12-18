package br.com.leledacuca.api.administracao.entity;

import java.time.OffsetDateTime;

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

/**
 * TB-25 - Canais de venda: LOJ e WEB (próprios), IFO e 99F (plataformas).
 * O recebimento de pedidos Web é controlado por "aceita_pedidos" do canal WEB (AT-17).
 * Desativar um canal externo aqui NÃO fecha a loja na plataforma.
 */
@Entity
@Table(name = "canais_venda")
public class CanalVenda {

    public static final String LOJA = "LOJ";
    public static final String WEB = "WEB";
    public static final String IFOOD = "IFO";
    public static final String NOVENTA_E_NOVE_FOOD = "99F";

    public enum TipoCanal {
        INTERNO,
        PROPRIO_DIGITAL,
        EXTERNO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo", nullable = false, length = 20)
    private String codigo;

    @Column(name = "nome", nullable = false, length = 100)
    private String nome;

    @Column(name = "descricao", length = 255)
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_canal", nullable = false, length = 30)
    private TipoCanal tipoCanal;

    @Column(name = "url_externa", length = 500)
    private String urlExterna;

    @Column(name = "aceita_pedidos", nullable = false)
    private Boolean aceitaPedidos = true;

    @Column(name = "integracao_ativa", nullable = false)
    private Boolean integracaoAtiva = false;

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

    public boolean proprio() {
        return tipoCanal == TipoCanal.INTERNO || tipoCanal == TipoCanal.PROPRIO_DIGITAL;
    }

    public boolean plataforma() {
        return tipoCanal == TipoCanal.EXTERNO;
    }

    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public TipoCanal getTipoCanal() { return tipoCanal; }
    public String getUrlExterna() { return urlExterna; }
    public void setUrlExterna(String urlExterna) { this.urlExterna = urlExterna; }
    public Boolean getAceitaPedidos() { return aceitaPedidos; }
    public void setAceitaPedidos(Boolean aceitaPedidos) { this.aceitaPedidos = aceitaPedidos; }
    public Boolean getIntegracaoAtiva() { return integracaoAtiva; }
    public Integer getOrdemExibicao() { return ordemExibicao; }
    public void setOrdemExibicao(Integer ordemExibicao) { this.ordemExibicao = ordemExibicao; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
