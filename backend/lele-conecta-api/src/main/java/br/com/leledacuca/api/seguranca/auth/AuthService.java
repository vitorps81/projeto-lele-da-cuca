package br.com.leledacuca.api.seguranca.auth;

import java.time.Duration;
import java.time.OffsetDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cliente.entity.Cliente;
import br.com.leledacuca.api.cliente.repository.ClienteRepository;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado.TipoConta;
import br.com.leledacuca.api.seguranca.entity.Usuario;
import br.com.leledacuca.api.seguranca.repository.UsuarioRepository;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Login/logout da conta administrativa e de clientes, com limitação de tentativas:
 * até 10 falhas por IP e 5 falhas por conta a cada 15 minutos.
 */
@Service
public class AuthService {

    private static final Duration JANELA_FALHAS = Duration.ofMinutes(15);
    private static final int MAX_FALHAS_IP = 10;
    private static final int MAX_FALHAS_CONTA = 5;
    private static final String CREDENCIAIS_INVALIDAS = "E-mail ou senha inválidos.";

    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;
    private final AuditoriaSeguranca auditoria;
    private final String hashFicticio;

    public AuthService(UsuarioRepository usuarioRepository, ClienteRepository clienteRepository,
            PasswordEncoder passwordEncoder, SessaoService sessaoService, AuditoriaSeguranca auditoria) {
        this.usuarioRepository = usuarioRepository;
        this.clienteRepository = clienteRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
        this.auditoria = auditoria;
        // Usado para gastar o mesmo tempo quando o e-mail não existe (evita enumeração por tempo)
        this.hashFicticio = passwordEncoder.encode("senha-ficticia-para-tempo-constante");
    }

    @Transactional
    public AuthResponse.Sessao loginAdmin(AuthRequest.Login dados, HttpServletRequest req, HttpServletResponse res) {
        verificarLimiteIp(AuditoriaSeguranca.LOGIN_ADMIN, req);
        Usuario usuario = usuarioRepository.buscarPorEmail(NormalizacaoUtil.email(dados.email()))
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
                .orElse(null);

        if (usuario == null) {
            passwordEncoder.matches(dados.senha(), hashFicticio);
            auditoria.registrar(null, null, AuditoriaSeguranca.LOGIN_ADMIN, false, req, "conta inexistente");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, CREDENCIAIS_INVALIDAS);
        }
        if (auditoria.falhasPorUsuario(AuditoriaSeguranca.LOGIN_ADMIN, usuario.getId(), JANELA_FALHAS) >= MAX_FALHAS_CONTA) {
            throw contaBloqueadaTemporariamente();
        }
        if (!passwordEncoder.matches(dados.senha(), usuario.getSenhaHash())) {
            auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.LOGIN_ADMIN, false, req, "senha incorreta");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, CREDENCIAIS_INVALIDAS);
        }

        usuario.setUltimoAcesso(OffsetDateTime.now());
        UsuarioAutenticado autenticado = new UsuarioAutenticado(TipoConta.ADMIN, usuario.getId(), usuario.getNome(),
                usuario.getEmail());
        sessaoService.iniciar(req, res, autenticado);
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.LOGIN_ADMIN, true, req, null);
        return sessaoAtual(req);
    }

    @Transactional
    public AuthResponse.Sessao loginCliente(AuthRequest.Login dados, HttpServletRequest req, HttpServletResponse res) {
        verificarLimiteIp(AuditoriaSeguranca.LOGIN_CLIENTE, req);
        Cliente cliente = clienteRepository.buscarPorEmail(NormalizacaoUtil.email(dados.email()))
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()) && c.possuiConta())
                .orElse(null);

        if (cliente == null) {
            passwordEncoder.matches(dados.senha(), hashFicticio);
            auditoria.registrar(null, null, AuditoriaSeguranca.LOGIN_CLIENTE, false, req, "conta inexistente");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, CREDENCIAIS_INVALIDAS);
        }
        if (auditoria.falhasPorCliente(AuditoriaSeguranca.LOGIN_CLIENTE, cliente.getId(), JANELA_FALHAS) >= MAX_FALHAS_CONTA) {
            throw contaBloqueadaTemporariamente();
        }
        if (!passwordEncoder.matches(dados.senha(), cliente.getSenhaHash())) {
            auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.LOGIN_CLIENTE, false, req, "senha incorreta");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, CREDENCIAIS_INVALIDAS);
        }
        if (!Boolean.TRUE.equals(cliente.getEmailVerificado())) {
            throw new RegraNegocioException(HttpStatus.FORBIDDEN,
                    "Confirme seu e-mail com o código enviado antes de entrar.");
        }

        cliente.setUltimoAcesso(OffsetDateTime.now());
        UsuarioAutenticado autenticado = new UsuarioAutenticado(TipoConta.CLIENTE, cliente.getId(), cliente.getNome(),
                cliente.getEmail());
        sessaoService.iniciar(req, res, autenticado);
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.LOGIN_CLIENTE, true, req, null);
        return sessaoAtual(req);
    }

    public void logout(HttpServletRequest req) {
        sessaoService.usuarioAtual().ifPresent(u -> auditoria.registrar(u.admin() ? u.id() : null,
                u.cliente() ? u.id() : null, AuditoriaSeguranca.LOGOUT, true, req, null));
        sessaoService.encerrar(req);
    }

    public AuthResponse.Sessao sessaoAtual(HttpServletRequest req) {
        return sessaoService.usuarioAtual()
                .map(u -> new AuthResponse.Sessao(true, u.tipo().name(), u.id(), u.nome(), u.email(),
                        sessaoService.bloqueada(req), sessaoService.expiracaoAbsoluta(req)))
                .orElseGet(AuthResponse.Sessao::anonima);
    }

    private void verificarLimiteIp(String tipo, HttpServletRequest req) {
        if (auditoria.falhasPorIp(tipo, req, JANELA_FALHAS) >= MAX_FALHAS_IP) {
            throw new RegraNegocioException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas tentativas de acesso. Aguarde alguns minutos e tente novamente.");
        }
    }

    private static RegraNegocioException contaBloqueadaTemporariamente() {
        return new RegraNegocioException(HttpStatus.TOO_MANY_REQUESTS,
                "Acesso temporariamente bloqueado por tentativas inválidas. Tente novamente em 15 minutos.");
    }
}
