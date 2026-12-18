package br.com.leledacuca.api.pedido.entity;

import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;

import br.com.leledacuca.api.pedido.entity.Pedido.Status;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-13 - Histórico de status (somente inserção; trigger no banco impede alteração). */
@Entity
@Table(name = "historico_status_pedido")
public class HistoricoStatusPedido {

    /** AJ04 - quem originou a mudança. */
    public enum Origem {
        ADMINISTRADOR,
        CLIENTE,
        SISTEMA,
        PLATAFORMA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pedido_id", nullable = false)
    private Long pedidoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_anterior", length = 30)
    private Status statusAnterior;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_novo", nullable = false, length = 30)
    private Status statusNovo;

    @Enumerated(EnumType.STRING)
    @Column(name = "origem_alteracao", nullable = false, length = 30)
    private Origem origemAlteracao;

    @Column(name = "observacao")
    private String observacao;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    protected HistoricoStatusPedido() {
    }

    public HistoricoStatusPedido(Long pedidoId, Long usuarioId, Status statusAnterior, Status statusNovo,
            Origem origemAlteracao, String observacao) {
        this.pedidoId = pedidoId;
        this.usuarioId = usuarioId;
        this.statusAnterior = statusAnterior;
        this.statusNovo = statusNovo;
        this.origemAlteracao = origemAlteracao;
        this.observacao = observacao;
    }

    public Long getId() { return id; }
    public Long getPedidoId() { return pedidoId; }
    public Long getUsuarioId() { return usuarioId; }
    public Status getStatusAnterior() { return statusAnterior; }
    public Status getStatusNovo() { return statusNovo; }
    public Origem getOrigemAlteracao() { return origemAlteracao; }
    public String getObservacao() { return observacao; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
