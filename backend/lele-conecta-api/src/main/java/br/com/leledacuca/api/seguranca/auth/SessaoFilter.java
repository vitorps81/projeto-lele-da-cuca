package br.com.leledacuca.api.seguranca.auth;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.fasterxml.jackson.databind.ObjectMapper;

import br.com.leledacuca.api.config.SecurityConfig;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

/**
 * Aplica a expiração absoluta da sessão e o bloqueio por PIN.
 * Registrado manualmente no SecurityConfig (não é @Component para não rodar duas vezes).
 */
public class SessaoFilter extends OncePerRequestFilter {

    private final SessaoService sessaoService;
    private final ObjectMapper objectMapper;

    public SessaoFilter(SessaoService sessaoService, ObjectMapper objectMapper) {
        this.sessaoService = sessaoService;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        HttpSession sessao = req.getSession(false);
        String caminho = req.getRequestURI();
        boolean areaRestrita = caminho.startsWith("/api/admin/") || caminho.startsWith("/api/cliente/");

        if (sessao != null && sessao.getAttribute(SessaoService.ATTR_EXPIRA_EM) instanceof Long expiraEm
                && System.currentTimeMillis() > expiraEm) {
            sessaoService.encerrar(req);
            if (areaRestrita) {
                SecurityConfig.escreverErro(objectMapper, req, res, HttpStatus.UNAUTHORIZED,
                        "Sessão expirada. Entre novamente.");
                return;
            }
            SecurityContextHolder.clearContext();
        } else if (sessao != null && caminho.startsWith("/api/admin/") && sessaoService.bloqueada(req)) {
            SecurityConfig.escreverErro(objectMapper, req, res, HttpStatus.LOCKED,
                    "Sessão bloqueada. Informe o PIN para continuar.");
            return;
        }
        chain.doFilter(req, res);
    }
}
