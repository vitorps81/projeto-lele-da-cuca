package br.com.leledacuca.api.administracao.entity;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** TB-26 - Configuração única da loja (id fixo 1). */
@Entity
@Table(name = "configuracoes_loja")
public class ConfiguracaoLoja {

    public static final long ID_UNICO = 1L;

    @Id
    private Long id;

    @Column(name = "nome_fantasia", nullable = false, length = 150)
    private String nomeFantasia;

    @Column(name = "razao_social", length = 150)
    private String razaoSocial;

    @Column(name = "cnpj", length = 14)
    private String cnpj;

    @Column(name = "descricao")
    private String descricao;

    @Column(name = "telefone", length = 20)
    private String telefone;

    @Column(name = "whatsapp", length = 20)
    private String whatsapp;

    @Column(name = "email", length = 150)
    private String email;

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

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "instagram_url", length = 500)
    private String instagramUrl;

    @Column(name = "fuso_horario", nullable = false, length = 60)
    private String fusoHorario;

    @Column(name = "aceita_entregas", nullable = false)
    private Boolean aceitaEntregas = true;

    @Column(name = "aceita_retiradas", nullable = false)
    private Boolean aceitaRetiradas = true;

    @Column(name = "aceita_consumo_local", nullable = false)
    private Boolean aceitaConsumoLocal = true;

    @Column(name = "pedido_minimo", nullable = false, precision = 10, scale = 2)
    private BigDecimal pedidoMinimo = BigDecimal.ZERO;

    @Column(name = "mensagem_loja_fechada", length = 255)
    private String mensagemLojaFechada;

    @Column(name = "distancia_entrega_gratis_km", nullable = false, precision = 6, scale = 3)
    private BigDecimal distanciaEntregaGratisKm;

    @Column(name = "distancia_maxima_entrega_km", nullable = false, precision = 6, scale = 3)
    private BigDecimal distanciaMaximaEntregaKm;

    @Column(name = "antecedencia_minima_entrega_minutos", nullable = false)
    private Integer antecedenciaMinimaEntregaMinutos = 30;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public String getNomeFantasia() { return nomeFantasia; }
    public void setNomeFantasia(String nomeFantasia) { this.nomeFantasia = nomeFantasia; }
    public String getRazaoSocial() { return razaoSocial; }
    public void setRazaoSocial(String razaoSocial) { this.razaoSocial = razaoSocial; }
    public String getCnpj() { return cnpj; }
    public void setCnpj(String cnpj) { this.cnpj = cnpj; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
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
    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
    public String getInstagramUrl() { return instagramUrl; }
    public void setInstagramUrl(String instagramUrl) { this.instagramUrl = instagramUrl; }
    public String getFusoHorario() { return fusoHorario; }
    public void setFusoHorario(String fusoHorario) { this.fusoHorario = fusoHorario; }
    public Boolean getAceitaEntregas() { return aceitaEntregas; }
    public void setAceitaEntregas(Boolean aceitaEntregas) { this.aceitaEntregas = aceitaEntregas; }
    public Boolean getAceitaRetiradas() { return aceitaRetiradas; }
    public void setAceitaRetiradas(Boolean aceitaRetiradas) { this.aceitaRetiradas = aceitaRetiradas; }
    public Boolean getAceitaConsumoLocal() { return aceitaConsumoLocal; }
    public void setAceitaConsumoLocal(Boolean aceitaConsumoLocal) { this.aceitaConsumoLocal = aceitaConsumoLocal; }
    public BigDecimal getPedidoMinimo() { return pedidoMinimo; }
    public void setPedidoMinimo(BigDecimal pedidoMinimo) { this.pedidoMinimo = pedidoMinimo; }
    public String getMensagemLojaFechada() { return mensagemLojaFechada; }
    public void setMensagemLojaFechada(String mensagemLojaFechada) { this.mensagemLojaFechada = mensagemLojaFechada; }
    public BigDecimal getDistanciaEntregaGratisKm() { return distanciaEntregaGratisKm; }
    public void setDistanciaEntregaGratisKm(BigDecimal distanciaEntregaGratisKm) { this.distanciaEntregaGratisKm = distanciaEntregaGratisKm; }
    public BigDecimal getDistanciaMaximaEntregaKm() { return distanciaMaximaEntregaKm; }
    public void setDistanciaMaximaEntregaKm(BigDecimal distanciaMaximaEntregaKm) { this.distanciaMaximaEntregaKm = distanciaMaximaEntregaKm; }
    public Integer getAntecedenciaMinimaEntregaMinutos() { return antecedenciaMinimaEntregaMinutos; }
    public void setAntecedenciaMinimaEntregaMinutos(Integer antecedenciaMinimaEntregaMinutos) { this.antecedenciaMinimaEntregaMinutos = antecedenciaMinimaEntregaMinutos; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
