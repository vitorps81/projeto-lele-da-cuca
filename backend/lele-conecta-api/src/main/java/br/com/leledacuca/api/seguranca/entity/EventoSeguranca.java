package br.com.leledacuca.api.seguranca.entity;

import java.net.InetAddress;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-03 - Log de eventos de segurança (sem segredos). Somente inserção; sem CRUD público. */
@Entity
@Table(name = "eventos_seguranca")
public class EventoSeguranca {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "cliente_id")
    private Long clienteId;

    @Column(name = "tipo_evento", nullable = false, length = 50)
    private String tipoEvento;

    @Column(name = "sucesso", nullable = false)
    private Boolean sucesso;

    @JdbcTypeCode(SqlTypes.INET)
    @Column(name = "endereco_ip", columnDefinition = "inet")
    private InetAddress enderecoIp;

    @Column(name = "descricao", length = 255)
    private String descricao;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    protected EventoSeguranca() {
    }

    public EventoSeguranca(Long usuarioId, Long clienteId, String tipoEvento, boolean sucesso,
            InetAddress enderecoIp, String descricao) {
        this.usuarioId = usuarioId;
        this.clienteId = clienteId;
        this.tipoEvento = tipoEvento;
        this.sucesso = sucesso;
        this.enderecoIp = enderecoIp;
        this.descricao = descricao == null || descricao.length() <= 255 ? descricao : descricao.substring(0, 255);
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public Long getClienteId() { return clienteId; }
    public String getTipoEvento() { return tipoEvento; }
    public Boolean getSucesso() { return sucesso; }
    public InetAddress getEnderecoIp() { return enderecoIp; }
    public String getDescricao() { return descricao; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
}
