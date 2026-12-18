package br.com.leledacuca.api.seguranca.auth;

import java.net.InetAddress;
import java.time.Duration;
import java.time.OffsetDateTime;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.seguranca.entity.EventoSeguranca;
import br.com.leledacuca.api.seguranca.repository.EventoSegurancaRepository;
import jakarta.servlet.http.HttpServletRequest;

/**
 * Registro de eventos de segurança (sem senhas, códigos ou tokens) e contagem de falhas recentes.
 * Usa transação própria para que a falha fique registrada mesmo quando a operação principal é revertida.
 */
@Component
public class AuditoriaSeguranca {

    public static final String LOGIN_ADMIN = "LOGIN_ADMIN";
    public static final String LOGIN_CLIENTE = "LOGIN_CLIENTE";
    public static final String LOGOUT = "LOGOUT";
    public static final String DESBLOQUEIO_PIN = "DESBLOQUEIO_PIN";
    public static final String DEFINICAO_PIN = "DEFINICAO_PIN";
    public static final String ALTERACAO_SENHA = "ALTERACAO_SENHA";
    public static final String RECUPERACAO_SOLICITADA = "RECUPERACAO_SOLICITADA";
    public static final String RECUPERACAO_CONFIRMADA = "RECUPERACAO_CONFIRMADA";
    public static final String VERIFICACAO_EMAIL = "VERIFICACAO_EMAIL";
    public static final String CADASTRO_CLIENTE = "CADASTRO_CLIENTE";
    public static final String CONTA_REMOVIDA = "CONTA_REMOVIDA";

    private final EventoSegurancaRepository repository;

    public AuditoriaSeguranca(EventoSegurancaRepository repository) {
        this.repository = repository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrar(Long usuarioId, Long clienteId, String tipo, boolean sucesso, HttpServletRequest req,
            String descricao) {
        repository.save(new EventoSeguranca(usuarioId, clienteId, tipo, sucesso, ip(req), descricao));
    }

    @Transactional(readOnly = true)
    public long falhasPorIp(String tipo, HttpServletRequest req, Duration janela) {
        InetAddress ip = ip(req);
        if (ip == null) {
            return 0;
        }
        return repository.countByTipoEventoAndSucessoFalseAndEnderecoIpAndCriadoEmAfter(tipo, ip,
                OffsetDateTime.now().minus(janela));
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void registrarNaTransacao(Long usuarioId, Long clienteId, String tipo,
            boolean sucesso, HttpServletRequest req, String descricao) {
        repository.save(new EventoSeguranca(usuarioId, clienteId, tipo, sucesso, ip(req), descricao));
    }

    @Transactional(readOnly = true)
    public long falhasPorUsuario(String tipo, Long usuarioId, Duration janela) {
        return repository.countByTipoEventoAndSucessoFalseAndUsuarioIdAndCriadoEmAfter(tipo, usuarioId,
                OffsetDateTime.now().minus(janela));
    }

    @Transactional(readOnly = true)
    public long falhasPorCliente(String tipo, Long clienteId, Duration janela) {
        return repository.countByTipoEventoAndSucessoFalseAndClienteIdAndCriadoEmAfter(tipo, clienteId,
                OffsetDateTime.now().minus(janela));
    }

    /** IP literal do cliente (com server.forward-headers-strategy em produção, atrás de proxy). */
    public static InetAddress ip(HttpServletRequest req) {
        if (req == null || req.getRemoteAddr() == null) {
            return null;
        }
        try {
            return InetAddress.getByName(req.getRemoteAddr());
        } catch (Exception e) {
            return null;
        }
    }
}
