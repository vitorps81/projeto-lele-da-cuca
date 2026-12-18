package br.com.leledacuca.api.pedido.entity;

import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-14 - Histórico de alterações do pedido com o antes/depois em JSONB (somente inserção). */
@Entity
@Table(name = "historico_alteracoes_pedido")
public class HistoricoAlteracaoPedido {

    public enum TipoAlteracao {
        ADICAO_ITEM,
        REMOCAO_ITEM,
        ALTERACAO_QUANTIDADE,
        ALTERACAO_OBSERVACAO,
        ALTERACAO_ENDERECO,
        ALTERACAO_HORARIO,
        RECALCULO_VALORES
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pedido_id", nullable = false)
    private Long pedidoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_alteracao", nullable = false, length = 50)
    private TipoAlteracao tipoAlteracao;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dados_anteriores", columnDefinition = "jsonb")
    private String dadosAnteriores;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dados_novos", columnDefinition = "jsonb")
    private String dadosNovos;

    @Column(name = "motivo", nullable = false, length = 255)
    private String motivo;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    protected HistoricoAlteracaoPedido() {
    }

    public HistoricoAlteracaoPedido(Long pedidoId, Long usuarioId, TipoAlteracao tipoAlteracao,
            String dadosAnteriores, String dadosNovos, String motivo) {
        this.pedidoId = pedidoId;
        this.usuarioId = usuarioId;
        this.tipoAlteracao = tipoAlteracao;
        this.dadosAnteriores = dadosAnteriores;
        this.dadosNovos = dadosNovos;
        this.motivo = motivo;
    }

    public Long getId() { return id; }
    public Long getPedidoId() { return pedidoId; }
    public Long getUsuarioId() { return usuarioId; }
    public TipoAlteracao getTipoAlteracao() { return tipoAlteracao; }
    public String getDadosAnteriores() { return dadosAnteriores; }
    public String getDadosNovos() { return dadosNovos; }
    public String getMotivo() { return motivo; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
