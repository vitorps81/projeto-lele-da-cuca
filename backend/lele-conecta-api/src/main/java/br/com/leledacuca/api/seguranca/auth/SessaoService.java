package br.com.leledacuca.api.seguranca.auth;

import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;

import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado.TipoConta;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.servlet.http.HttpSessionEvent;
import jakarta.servlet.http.HttpSessionListener;

/**
 * Sessões no servidor (AT-03):
 * - expiração por inatividade: admin 30 min, cliente 60 min;
 * - expiração absoluta: admin 12 h, cliente 24 h;
 * - bloqueio da sessão administrativa (desbloqueio por PIN);
 * - invalidação de todas as sessões de uma conta (troca/recuperação de senha).
 *
 * TODO decisão pendente: persistência de sessões. Hoje ficam em memória (reiniciar a API desconecta todos).
 */
@Service
public class SessaoService implements HttpSessionListener {

    public static final String ATTR_CONTA = "LELE_CONTA";
    public static final String ATTR_EXPIRA_EM = "LELE_EXPIRA_EM";
    public static final String ATTR_BLOQUEADA = "LELE_BLOQUEADA";
    public static final String ATTR_TENTATIVAS_PIN = "LELE_TENTATIVAS_PIN";

    private final Map<String, Set<HttpSession>> sessoesPorConta = new ConcurrentHashMap<>();
    private final SecurityContextRepository securityContextRepository;
    private final AppProperties propriedades;

    public SessaoService(SecurityContextRepository securityContextRepository, AppProperties propriedades) {
        this.securityContextRepository = securityContextRepository;
        this.propriedades = propriedades;
    }

    /** Cria uma sessão nova (evita fixação de sessão) e grava o contexto de segurança nela. */
    public void iniciar(HttpServletRequest req, HttpServletResponse res, UsuarioAutenticado usuario) {
        HttpSession antiga = req.getSession(false);
        if (antiga != null) {
            invalidarSilenciosamente(antiga);
        }
        HttpSession sessao = req.getSession(true);

        AppProperties.Seguranca seg = propriedades.seguranca();
        Duration inatividade = usuario.admin() ? seg.sessaoAdminInatividade() : seg.sessaoClienteInatividade();
        Duration maxima = usuario.admin() ? seg.sessaoAdminMaxima() : seg.sessaoClienteMaxima();

        sessao.setMaxInactiveInterval((int) inatividade.toSeconds());
        sessao.setAttribute(ATTR_CONTA, usuario.chaveConta());
        sessao.setAttribute(ATTR_EXPIRA_EM, Instant.now().plus(maxima).toEpochMilli());
        sessao.setAttribute(ATTR_BLOQUEADA, Boolean.FALSE);

        Authentication autenticacao = UsernamePasswordAuthenticationToken.authenticated(usuario, null,
                List.of(new SimpleGrantedAuthority("ROLE_" + usuario.tipo().name())));
        SecurityContext contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(autenticacao);
        SecurityContextHolder.setContext(contexto);
        securityContextRepository.saveContext(contexto, req, res);

        sessoesPorConta.computeIfAbsent(usuario.chaveConta(), chave -> ConcurrentHashMap.newKeySet()).add(sessao);
    }

    public void encerrar(HttpServletRequest req) {
        HttpSession sessao = req.getSession(false);
        if (sessao != null) {
            invalidarSilenciosamente(sessao);
        }
        SecurityContextHolder.clearContext();
    }

    /** Invalida todas as sessões da conta, exceto (opcionalmente) a sessão atual. */
    public void invalidarTodas(TipoConta tipo, Long id, String excetoSessaoId) {
        Set<HttpSession> sessoes = sessoesPorConta.get(UsuarioAutenticado.chaveConta(tipo, id));
        if (sessoes == null) {
            return;
        }
        for (HttpSession sessao : Set.copyOf(sessoes)) {
            if (excetoSessaoId == null || !excetoSessaoId.equals(idSeguro(sessao))) {
                invalidarSilenciosamente(sessao);
            }
        }
    }

    public Optional<UsuarioAutenticado> usuarioAtual() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao != null && autenticacao.getPrincipal() instanceof UsuarioAutenticado usuario) {
            return Optional.of(usuario);
        }
        return Optional.empty();
    }

    public UsuarioAutenticado exigirAdmin() {
        return usuarioAtual().filter(UsuarioAutenticado::admin)
                .orElseThrow(() -> new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Autenticação administrativa necessária."));
    }

    public UsuarioAutenticado exigirCliente() {
        return usuarioAtual().filter(UsuarioAutenticado::cliente)
                .orElseThrow(() -> new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Entre na sua conta para continuar."));
    }

    public void bloquear(HttpServletRequest req) {
        HttpSession sessao = exigirSessao(req);
        synchronized (sessao) {
            if (!Boolean.TRUE.equals(sessao.getAttribute(ATTR_BLOQUEADA))) {
                sessao.setAttribute(ATTR_BLOQUEADA, Boolean.TRUE);
                sessao.setAttribute(ATTR_TENTATIVAS_PIN, 0);
            }
        }
    }

    public void desbloquear(HttpServletRequest req) {
        HttpSession sessao = exigirSessao(req);
        sessao.setAttribute(ATTR_BLOQUEADA, Boolean.FALSE);
        sessao.setAttribute(ATTR_TENTATIVAS_PIN, 0);
    }

    public boolean bloqueada(HttpServletRequest req) {
        HttpSession sessao = req.getSession(false);
        return sessao != null && Boolean.TRUE.equals(sessao.getAttribute(ATTR_BLOQUEADA));
    }

    /** Incrementa e devolve o número de tentativas de PIN inválidas na sessão atual. */
    public int registrarTentativaPinInvalida(HttpServletRequest req) {
        HttpSession sessao = exigirSessao(req);
        Object atual = sessao.getAttribute(ATTR_TENTATIVAS_PIN);
        int tentativas = (atual instanceof Integer valor ? valor : 0) + 1;
        sessao.setAttribute(ATTR_TENTATIVAS_PIN, tentativas);
        return tentativas;
    }

    public OffsetDateTime expiracaoAbsoluta(HttpServletRequest req) {
        HttpSession sessao = req.getSession(false);
        if (sessao != null && sessao.getAttribute(ATTR_EXPIRA_EM) instanceof Long expira) {
            return OffsetDateTime.ofInstant(Instant.ofEpochMilli(expira), ZoneOffset.UTC);
        }
        return null;
    }

    public String idSessaoAtual(HttpServletRequest req) {
        HttpSession sessao = req.getSession(false);
        return sessao == null ? null : sessao.getId();
    }

    @Override
    public void sessionDestroyed(HttpSessionEvent evento) {
        HttpSession sessao = evento.getSession();
        Object chave = sessao.getAttribute(ATTR_CONTA);
        if (chave instanceof String conta) {
            Set<HttpSession> sessoes = sessoesPorConta.get(conta);
            if (sessoes != null) {
                sessoes.remove(sessao);
                if (sessoes.isEmpty()) {
                    sessoesPorConta.remove(conta, sessoes);
                }
            }
        }
    }

    private HttpSession exigirSessao(HttpServletRequest req) {
        HttpSession sessao = req.getSession(false);
        if (sessao == null) {
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Sessão inexistente ou expirada.");
        }
        return sessao;
    }

    private static String idSeguro(HttpSession sessao) {
        try {
            return sessao.getId();
        } catch (IllegalStateException e) {
            return null;
        }
    }

    private static void invalidarSilenciosamente(HttpSession sessao) {
        try {
            sessao.invalidate();
        } catch (IllegalStateException ignorada) {
            // sessão já invalidada
        }
    }
}
