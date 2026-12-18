package br.com.leledacuca.api.pedido.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import com.fasterxml.jackson.databind.JsonNode;

import br.com.leledacuca.api.administracao.entity.CanalVenda;
import br.com.leledacuca.api.entrega.entity.HorarioEntrega;
import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

/**
 * TB-11 - Pedido. Nunca é excluído (cancelamento motivado). O total é sempre calculado no servidor:
 * soma dos itens após desconto unitário, menos desconto geral, mais taxa de entrega.
 */
@Entity
@Table(name = "pedidos")
public class Pedido {

    public enum Status {
        PENDENTE,
        EM_PREPARO,
        PRONTO,
        SAIU_PARA_ENTREGA,
        CONCLUIDO,
        CANCELADO,
        ENTREGA_NAO_REALIZADA;

        public boolean finalizado() {
            return this == CONCLUIDO || this == CANCELADO || this == ENTREGA_NAO_REALIZADA;
        }
    }

    public enum TipoAtendimento {
        CONSUMO_LOCAL,
        RETIRADA,
        ENTREGA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo", nullable = false, length = 30)
    private String codigo;

    @Column(name = "cliente_id")
    private Long clienteId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canal_venda_id", nullable = false)
    private CanalVenda canalVenda;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "horario_entrega_id")
    private HorarioEntrega horarioEntrega;

    @Column(name = "codigo_externo", length = 100)
    private String codigoExterno;

    @Column(name = "nome_cliente", nullable = false, length = 150)
    private String nomeCliente;

    @Column(name = "telefone_cliente", length = 20)
    private String telefoneCliente;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_atendimento", nullable = false, length = 30)
    private TipoAtendimento tipoAtendimento;

    @Enumerated(EnumType.STRING)
    @Column(name = "periodo_atendimento", nullable = false, length = 20)
    private Periodo periodoAtendimento;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private Status status = Status.PENDENTE;

    @Column(name = "subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "desconto", nullable = false, precision = 10, scale = 2)
    private BigDecimal desconto = BigDecimal.ZERO;

    @Column(name = "taxa_entrega", nullable = false, precision = 10, scale = 2)
    private BigDecimal taxaEntrega = BigDecimal.ZERO;

    @Column(name = "valor_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorTotal;

    @Column(name = "observacoes")
    private String observacoes;

    @Column(name = "motivo_cancelamento")
    private String motivoCancelamento;

    @Column(name = "data_entrega")
    private LocalDate dataEntrega;

    @Column(name = "chave_idempotencia")
    private UUID chaveIdempotencia;

    @Column(name = "requisicao_hash", length = 64)
    private String requisicaoHash;

    @Column(name = "token_acompanhamento_hash", length = 255)
    private String tokenAcompanhamentoHash;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "contexto_promocional", columnDefinition = "jsonb")
    private JsonNode contextoPromocional;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    @Column(name = "finalizado_em")
    private OffsetDateTime finalizadoEm;

    @Column(name = "cancelado_em")
    private OffsetDateTime canceladoEm;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<ItemPedido> itens = new ArrayList<>();

    public void adicionarItem(ItemPedido item) {
        item.setPedido(this);
        itens.add(item);
    }

    public boolean entregaPropria() {
        return tipoAtendimento == TipoAtendimento.ENTREGA && canalVenda != null && canalVenda.proprio();
    }

    public JsonNode getContextoPromocional() { return contextoPromocional; }
    public void setContextoPromocional(JsonNode contextoPromocional) { this.contextoPromocional = contextoPromocional; }
    public Long getId() { return id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public CanalVenda getCanalVenda() { return canalVenda; }
    public void setCanalVenda(CanalVenda canalVenda) { this.canalVenda = canalVenda; }
    public HorarioEntrega getHorarioEntrega() { return horarioEntrega; }
    public void setHorarioEntrega(HorarioEntrega horarioEntrega) { this.horarioEntrega = horarioEntrega; }
    public String getCodigoExterno() { return codigoExterno; }
    public void setCodigoExterno(String codigoExterno) { this.codigoExterno = codigoExterno; }
    public String getNomeCliente() { return nomeCliente; }
    public void setNomeCliente(String nomeCliente) { this.nomeCliente = nomeCliente; }
    public String getTelefoneCliente() { return telefoneCliente; }
    public void setTelefoneCliente(String telefoneCliente) { this.telefoneCliente = telefoneCliente; }
    public TipoAtendimento getTipoAtendimento() { return tipoAtendimento; }
    public void setTipoAtendimento(TipoAtendimento tipoAtendimento) { this.tipoAtendimento = tipoAtendimento; }
    public Periodo getPeriodoAtendimento() { return periodoAtendimento; }
    public void setPeriodoAtendimento(Periodo periodoAtendimento) { this.periodoAtendimento = periodoAtendimento; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    public BigDecimal getDesconto() { return desconto; }
    public void setDesconto(BigDecimal desconto) { this.desconto = desconto; }
    public BigDecimal getTaxaEntrega() { return taxaEntrega; }
    public void setTaxaEntrega(BigDecimal taxaEntrega) { this.taxaEntrega = taxaEntrega; }
    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public String getMotivoCancelamento() { return motivoCancelamento; }
    public void setMotivoCancelamento(String motivoCancelamento) { this.motivoCancelamento = motivoCancelamento; }
    public LocalDate getDataEntrega() { return dataEntrega; }
    public void setDataEntrega(LocalDate dataEntrega) { this.dataEntrega = dataEntrega; }
    public UUID getChaveIdempotencia() { return chaveIdempotencia; }
    public void setChaveIdempotencia(UUID chaveIdempotencia) { this.chaveIdempotencia = chaveIdempotencia; }
    public String getRequisicaoHash() { return requisicaoHash; }
    public void setRequisicaoHash(String requisicaoHash) { this.requisicaoHash = requisicaoHash; }
    public String getTokenAcompanhamentoHash() { return tokenAcompanhamentoHash; }
    public void setTokenAcompanhamentoHash(String tokenAcompanhamentoHash) { this.tokenAcompanhamentoHash = tokenAcompanhamentoHash; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
    public OffsetDateTime getFinalizadoEm() { return finalizadoEm; }
    public void setFinalizadoEm(OffsetDateTime finalizadoEm) { this.finalizadoEm = finalizadoEm; }
    public OffsetDateTime getCanceladoEm() { return canceladoEm; }
    public void setCanceladoEm(OffsetDateTime canceladoEm) { this.canceladoEm = canceladoEm; }
    public List<ItemPedido> getItens() { return itens; }
}
