package br.com.leledacuca.api.administracao.entity;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * TB-28 - Exceção por data/período: substitui o horário semanal (feriado, fechamento, horário especial).
 * Não ignora bloqueios de canal/modalidade.
 */
@Entity
@Table(name = "excecoes_funcionamento")
public class ExcecaoFuncionamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "data", nullable = false)
    private LocalDate data;

    @Enumerated(EnumType.STRING)
    @Column(name = "periodo", nullable = false, length = 20)
    private Periodo periodo;

    @Column(name = "fechado", nullable = false)
    private Boolean fechado = true;

    @Column(name = "hora_abertura")
    private LocalTime horaAbertura;

    @Column(name = "hora_fechamento")
    private LocalTime horaFechamento;

    @Column(name = "inicio_pedidos_web")
    private LocalTime inicioPedidosWeb;

    @Column(name = "fim_pedidos_web")
    private LocalTime fimPedidosWeb;

    @Column(name = "motivo", length = 255)
    private String motivo;

    @Column(name = "ativo", nullable = false)
    private Boolean ativo = true;

    @CreationTimestamp
    @Column(name = "criado_em", nullable = false, updatable = false)
    private OffsetDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public Long getId() { return id; }
    public LocalDate getData() { return data; }
    public void setData(LocalDate data) { this.data = data; }
    public Periodo getPeriodo() { return periodo; }
    public void setPeriodo(Periodo periodo) { this.periodo = periodo; }
    public Boolean getFechado() { return fechado; }
    public void setFechado(Boolean fechado) { this.fechado = fechado; }
    public LocalTime getHoraAbertura() { return horaAbertura; }
    public void setHoraAbertura(LocalTime horaAbertura) { this.horaAbertura = horaAbertura; }
    public LocalTime getHoraFechamento() { return horaFechamento; }
    public void setHoraFechamento(LocalTime horaFechamento) { this.horaFechamento = horaFechamento; }
    public LocalTime getInicioPedidosWeb() { return inicioPedidosWeb; }
    public void setInicioPedidosWeb(LocalTime inicioPedidosWeb) { this.inicioPedidosWeb = inicioPedidosWeb; }
    public LocalTime getFimPedidosWeb() { return fimPedidosWeb; }
    public void setFimPedidosWeb(LocalTime fimPedidosWeb) { this.fimPedidosWeb = fimPedidosWeb; }
    public String getMotivo() { return motivo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }
    public Boolean getAtivo() { return ativo; }
    public void setAtivo(Boolean ativo) { this.ativo = ativo; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
