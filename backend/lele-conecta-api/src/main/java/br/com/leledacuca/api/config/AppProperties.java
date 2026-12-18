package br.com.leledacuca.api.config;

import java.time.Duration;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Propriedades "app.*" do application.properties.
 * Valores sensíveis (segredo HMAC, senha do admin inicial) vêm de variáveis de ambiente.
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        String fusoHorario,
        Cors cors,
        Seguranca seguranca,
        AdminInicial adminInicial) {

    public AppProperties {
        if (fusoHorario == null || fusoHorario.isBlank()) {
            fusoHorario = "America/Sao_Paulo";
        }
        if (cors == null) {
            cors = new Cors(List.of());
        }
        if (seguranca == null) {
            seguranca = new Seguranca(null, false, null, null, null, null);
        }
        if (adminInicial == null) {
            adminInicial = new AdminInicial(null, null, null);
        }
    }

    public ZoneId zona() {
        return ZoneId.of(fusoHorario);
    }

    /** Data atual no fuso da loja (America/Sao_Paulo). */
    public LocalDate hoje() {
        return LocalDate.now(zona());
    }

    /** Data e hora atuais no fuso da loja. */
    public ZonedDateTime agora() {
        return ZonedDateTime.now(zona());
    }

    public record Cors(List<String> origensPermitidas) {
        public Cors {
            origensPermitidas = origensPermitidas == null ? List.of() : List.copyOf(origensPermitidas);
        }
    }

    public record Seguranca(
            String hmacSegredo,
            boolean exibirCodigosNoLog,
            Duration sessaoAdminInatividade,
            Duration sessaoAdminMaxima,
            Duration sessaoClienteInatividade,
            Duration sessaoClienteMaxima) {

        public Seguranca {
            sessaoAdminInatividade = sessaoAdminInatividade == null ? Duration.ofMinutes(30) : sessaoAdminInatividade;
            sessaoAdminMaxima = sessaoAdminMaxima == null ? Duration.ofHours(12) : sessaoAdminMaxima;
            sessaoClienteInatividade = sessaoClienteInatividade == null ? Duration.ofMinutes(60) : sessaoClienteInatividade;
            sessaoClienteMaxima = sessaoClienteMaxima == null ? Duration.ofHours(24) : sessaoClienteMaxima;
        }
    }

    public record AdminInicial(String nome, String email, String senha) {
    }
}
