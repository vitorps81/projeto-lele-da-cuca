package br.com.leledacuca.api.seguranca.auth;

import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.cliente.service.ClienteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

/**
 * Autenticação e sessão (rotas públicas em /api/auth; as regras de autorização ficam nos serviços).
 * Toda requisição de escrita precisa do cabeçalho X-XSRF-TOKEN (obtido em GET /api/auth/csrf).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String MENSAGEM_GENERICA =
            "Se o e-mail estiver cadastrado e verificado, enviaremos um código de 6 dígitos.";

    private final AuthService authService;
    private final RecuperacaoService recuperacaoService;
    private final PinService pinService;
    private final ClienteService clienteService;

    public AuthController(AuthService authService, RecuperacaoService recuperacaoService, PinService pinService,
            ClienteService clienteService) {
        this.authService = authService;
        this.recuperacaoService = recuperacaoService;
        this.pinService = pinService;
        this.clienteService = clienteService;
    }

    @GetMapping("/csrf")
    public AuthResponse.Csrf csrf(CsrfToken token) {
        return new AuthResponse.Csrf(token.getHeaderName(), token.getParameterName(), token.getToken());
    }

    @GetMapping("/sessao")
    public AuthResponse.Sessao sessao(HttpServletRequest req) {
        return authService.sessaoAtual(req);
    }

    @PostMapping("/admin/login")
    public AuthResponse.Sessao loginAdmin(@Valid @RequestBody AuthRequest.Login dados, HttpServletRequest req,
            HttpServletResponse res) {
        return authService.loginAdmin(dados, req, res);
    }

    @PostMapping("/cliente/login")
    public AuthResponse.Sessao loginCliente(@Valid @RequestBody AuthRequest.Login dados, HttpServletRequest req,
            HttpServletResponse res) {
        return authService.loginCliente(dados, req, res);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest req) {
        authService.logout(req);
    }

    // ------------------------------------------------------------ Bloqueio de sessão (admin)

    @PostMapping("/sessao/bloquear")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void bloquear(HttpServletRequest req) {
        pinService.bloquear(req);
    }

    @PostMapping("/sessao/desbloquear")
    public AuthResponse.Sessao desbloquear(@Valid @RequestBody AuthRequest.Pin dados, HttpServletRequest req) {
        pinService.desbloquear(dados.pin(), req);
        return authService.sessaoAtual(req);
    }

    // ------------------------------------------------------------ Cadastro e verificação de cliente

    @PostMapping("/cliente/cadastro")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse.Mensagem cadastrarCliente(@Valid @RequestBody AuthRequest.CadastroCliente dados,
            HttpServletRequest req) {
        clienteService.cadastrarConta(dados, req);
        return new AuthResponse.Mensagem("Cadastro realizado. Enviamos um código de verificação para o seu e-mail.");
    }

    @PostMapping("/cliente/verificar-email")
    public AuthResponse.Mensagem verificarEmail(@Valid @RequestBody AuthRequest.ConfirmarCodigo dados,
            HttpServletRequest req) {
        recuperacaoService.confirmarVerificacaoEmail(dados.email(), dados.codigo(), req);
        return new AuthResponse.Mensagem("E-mail verificado. Você já pode entrar.");
    }

    @PostMapping("/cliente/reenviar-verificacao")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AuthResponse.Mensagem reenviarVerificacao(@Valid @RequestBody AuthRequest.SolicitacaoEmail dados) {
        recuperacaoService.reenviarVerificacaoEmail(dados.email());
        return new AuthResponse.Mensagem(MENSAGEM_GENERICA);
    }

    // ------------------------------------------------------------ Recuperação de senha

    @PostMapping("/admin/recuperacao/solicitar")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AuthResponse.Mensagem solicitarRecuperacaoAdmin(@Valid @RequestBody AuthRequest.SolicitacaoEmail dados,
            HttpServletRequest req) {
        recuperacaoService.solicitarRecuperacaoAdmin(dados.email(), req);
        return new AuthResponse.Mensagem(MENSAGEM_GENERICA);
    }

    @PostMapping("/admin/recuperacao/confirmar")
    public AuthResponse.Mensagem confirmarRecuperacaoAdmin(@Valid @RequestBody AuthRequest.RedefinirSenha dados,
            HttpServletRequest req) {
        recuperacaoService.confirmarRecuperacaoAdmin(dados.email(), dados.codigo(), dados.novaSenha(), req);
        return new AuthResponse.Mensagem("Senha redefinida. Entre novamente.");
    }

    @PostMapping("/cliente/recuperacao/solicitar")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public AuthResponse.Mensagem solicitarRecuperacaoCliente(@Valid @RequestBody AuthRequest.SolicitacaoEmail dados,
            HttpServletRequest req) {
        recuperacaoService.solicitarRecuperacaoCliente(dados.email(), req);
        return new AuthResponse.Mensagem(MENSAGEM_GENERICA);
    }

    @PostMapping("/cliente/recuperacao/confirmar")
    public AuthResponse.Mensagem confirmarRecuperacaoCliente(@Valid @RequestBody AuthRequest.RedefinirSenha dados,
            HttpServletRequest req) {
        recuperacaoService.confirmarRecuperacaoCliente(dados.email(), dados.codigo(), dados.novaSenha(), req);
        return new AuthResponse.Mensagem("Senha redefinida. Entre novamente.");
    }
}
