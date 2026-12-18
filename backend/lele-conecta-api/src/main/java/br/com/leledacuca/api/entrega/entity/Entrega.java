package br.com.leledacuca.api.entrega.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * TB-16 - Dados da entrega de um pedido. Guarda cópia histórica do endereço e da distância
 * (alterar o endereço do cliente depois não muda o pedido). Acompanhamento por token, não GPS.
 */
@Entity
@Table(name = "entregas")
public class Entrega {

    public enum TipoEntrega {
        /** Entregador da loja (ocupa capacidade da faixa). */
        PROPRIA,
        /** Logística da plataforma (iFood/99Food). */
        PLATAFORMA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pedido_id", nullable = false)
    private Long pedidoId;

    @Column(name = "endereco_id")
    private Long enderecoId;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_entrega", nullable = false, length = 30)
    private TipoEntrega tipoEntrega;

    @Column(name = "nome_destinatario", nullable = false, length = 150)
    private String nomeDestinatario;

    @Column(name = "telefone_destinatario", length = 20)
    private String telefoneDestinatario;

    @Column(name = "cep", length = 8)
    private String cep;

    @Column(name = "logradouro", length = 150)
    private String logradouro;

    @Column(name = "numero", length = 20)
    private String numero;

    @Column(name = "complemento", length = 150)
    private String complemento;

    @Column(name = "bairro", length = 100)
    private String bairro;

    @Column(name = "cidade", length = 100)
    private String cidade;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "estado", length = 2)
    private String estado;

    @Column(name = "referencia", length = 255)
    private String referencia;

    @Column(name = "observacoes")
    private String observacoes;

    @Column(name = "distancia_km", precision = 8, scale = 3)
    private BigDecimal distanciaKm;

    @Column(name = "saiu_para_entrega_em")
    private OffsetDateTime saiuParaEntregaEm;

    @Column(name = "entregue_em")
    private OffsetDateTime entregueEm;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public Long getPedidoId() { return pedidoId; }
    public void setPedidoId(Long pedidoId) { this.pedidoId = pedidoId; }
    public Long getEnderecoId() { return enderecoId; }
    public void setEnderecoId(Long enderecoId) { this.enderecoId = enderecoId; }
    public TipoEntrega getTipoEntrega() { return tipoEntrega; }
    public void setTipoEntrega(TipoEntrega tipoEntrega) { this.tipoEntrega = tipoEntrega; }
    public String getNomeDestinatario() { return nomeDestinatario; }
    public void setNomeDestinatario(String nomeDestinatario) { this.nomeDestinatario = nomeDestinatario; }
    public String getTelefoneDestinatario() { return telefoneDestinatario; }
    public void setTelefoneDestinatario(String telefoneDestinatario) { this.telefoneDestinatario = telefoneDestinatario; }
    public String getCep() { return cep; }
    public void setCep(String cep) { this.cep = cep; }
    public String getLogradouro() { return logradouro; }
    public void setLogradouro(String logradouro) { this.logradouro = logradouro; }
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }
    public String getComplemento() { return complemento; }
    public void setComplemento(String complemento) { this.complemento = complemento; }
    public String getBairro() { return bairro; }
    public void setBairro(String bairro) { this.bairro = bairro; }
    public String getCidade() { return cidade; }
    public void setCidade(String cidade) { this.cidade = cidade; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getReferencia() { return referencia; }
    public void setReferencia(String referencia) { this.referencia = referencia; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public BigDecimal getDistanciaKm() { return distanciaKm; }
    public void setDistanciaKm(BigDecimal distanciaKm) { this.distanciaKm = distanciaKm; }
    public OffsetDateTime getSaiuParaEntregaEm() { return saiuParaEntregaEm; }
    public void setSaiuParaEntregaEm(OffsetDateTime saiuParaEntregaEm) { this.saiuParaEntregaEm = saiuParaEntregaEm; }
    public OffsetDateTime getEntregueEm() { return entregueEm; }
    public void setEntregueEm(OffsetDateTime entregueEm) { this.entregueEm = entregueEm; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
