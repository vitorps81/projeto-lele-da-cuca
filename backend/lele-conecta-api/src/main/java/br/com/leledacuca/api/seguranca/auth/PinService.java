package br.com.leledacuca.api.seguranca.auth;

import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.seguranca.entity.Usuario;
import br.com.leledacuca.api.seguranca.repository.UsuarioRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import jakarta.servlet.http.HttpServletRequest;

/**
 * PIN de seis dígitos da conta administrativa.
 * Serve APENAS para desbloquear uma sessão válida (não substitui a senha no login).
 */
@Service
public class PinService {

    private static final int MAX_TENTATIVAS_PIN = 5;
    private static final Set<String> PINS_FRACOS = Set.of("123456", "654321", "012345", "123123", "112233");

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;
    private final AuditoriaSeguranca auditoria;

    public PinService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
            SessaoService sessaoService, AuditoriaSeguranca auditoria) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
        this.auditoria = auditoria;
    }

    @Transactional
    public void definirPin(String senhaAtual, String pin, HttpServletRequest req) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Usuario usuario = carregar(admin.id());
        if (!passwordEncoder.matches(senhaAtual, usuario.getSenhaHash())) {
            auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.DEFINICAO_PIN, false, req, "senha incorreta");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Senha atual incorreta.");
        }
        validarPin(pin);
        usuario.setPinHash(passwordEncoder.encode(pin));
        usuarioRepository.save(usuario);
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.DEFINICAO_PIN, true, req, null);
    }

    public void bloquear(HttpServletRequest req) {
        sessaoService.exigirAdmin();
        sessaoService.bloquear(req);
    }

    @Transactional(readOnly = true)
    public void desbloquear(String pin, HttpServletRequest req) {
        UsuarioAutenticado admin = sessaoService.exigirAdmin();
        Usuario usuario = carregar(admin.id());
        if (usuario.getPinHash() == null) {
            throw new RegraNegocioException("PIN não definido. Encerre a sessão e entre novamente com a senha.");
        }
        if (passwordEncoder.matches(pin, usuario.getPinHash())) {
            sessaoService.desbloquear(req);
            auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.DESBLOQUEIO_PIN, true, req, null);
            return;
        }
        int tentativas = sessaoService.registrarTentativaPinInvalida(req);
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.DESBLOQUEIO_PIN, false, req,
                "tentativa " + tentativas);
        if (tentativas >= MAX_TENTATIVAS_PIN) {
            sessaoService.encerrar(req);
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED,
                    "Sessão encerrada após tentativas inválidas de PIN. Entre novamente com a senha.");
        }
        throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, "PIN incorreto.");
    }

    static void validarPin(String pin) {
        if (pin == null || !pin.matches("\\d{6}")) {
            throw new RegraNegocioException("O PIN deve ter exatamente 6 dígitos.");
        }
        if (pin.chars().distinct().count() == 1 || PINS_FRACOS.contains(pin)) {
            throw new RegraNegocioException("Escolha um PIN menos previsível.");
        }
    }

    private Usuario carregar(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Usuário", id));
    }
}
