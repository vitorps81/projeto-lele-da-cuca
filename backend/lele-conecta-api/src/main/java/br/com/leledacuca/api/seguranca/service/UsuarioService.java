package br.com.leledacuca.api.seguranca.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.seguranca.auth.AuditoriaSeguranca;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado.TipoConta;
import br.com.leledacuca.api.seguranca.dto.UsuarioRequest;
import br.com.leledacuca.api.seguranca.dto.UsuarioResponse;
import br.com.leledacuca.api.seguranca.entity.Usuario;
import br.com.leledacuca.api.seguranca.mapper.UsuarioMapper;
import br.com.leledacuca.api.seguranca.repository.UsuarioRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;
import jakarta.servlet.http.HttpServletRequest;

/** Conta administrativa única: criação inicial autorizada, perfil e troca de senha. */
@Service
public class UsuarioService {

    private static final Logger log = LoggerFactory.getLogger(UsuarioService.class);

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;
    private final AuditoriaSeguranca auditoria;
    private final AppProperties propriedades;

    public UsuarioService(UsuarioRepository usuarioRepository, UsuarioMapper usuarioMapper,
            PasswordEncoder passwordEncoder, SessaoService sessaoService, AuditoriaSeguranca auditoria,
            AppProperties propriedades) {
        this.usuarioRepository = usuarioRepository;
        this.usuarioMapper = usuarioMapper;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
        this.auditoria = auditoria;
        this.propriedades = propriedades;
    }

    /**
     * Criação inicial autorizada: na primeira inicialização, cria o usuário id=1 a partir de
     * ADMIN_EMAIL / ADMIN_SENHA. Não existe cadastro administrativo público.
     */
    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void criarAdminInicialSeNecessario() {
        if (usuarioRepository.existsById(Usuario.ID_ADMIN)) {
            return;
        }
        AppProperties.AdminInicial inicial = propriedades.adminInicial();
        String email = NormalizacaoUtil.email(inicial.email());
        if (email == null || inicial.senha() == null || inicial.senha().isBlank()) {
            log.warn("Conta administrativa ainda não criada: defina ADMIN_EMAIL e ADMIN_SENHA e reinicie a API.");
            return;
        }
        if (!NormalizacaoUtil.emailValido(email)) {
            log.error("ADMIN_EMAIL inválido; conta administrativa não criada.");
            return;
        }
        try {
            validarSenhaForte(inicial.senha());
        } catch (RegraNegocioException e) {
            log.error("ADMIN_SENHA fraca; conta administrativa não criada. {}", e.getMessage());
            return;
        }

        Usuario usuario = new Usuario();
        usuario.setId(Usuario.ID_ADMIN);
        usuario.setNome(inicial.nome() == null || inicial.nome().isBlank() ? "Administrador" : inicial.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(inicial.senha()));
        // Criação autorizada pelo responsável: o e-mail informado é considerado verificado.
        usuario.setEmailVerificado(true);
        usuarioRepository.save(usuario);
        log.info("Conta administrativa inicial criada. Remova ADMIN_SENHA das variáveis de ambiente.");
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil() {
        return usuarioMapper.paraResponse(carregar(sessaoService.exigirAdmin().id()));
    }

    @Transactional
    public UsuarioResponse atualizarPerfil(UsuarioRequest dados) {
        Usuario usuario = carregar(sessaoService.exigirAdmin().id());
        String telefone = NormalizacaoUtil.somenteDigitos(dados.telefone());
        if (telefone != null && !NormalizacaoUtil.telefoneValido(telefone)) {
            throw new RegraNegocioException("Informe um telefone válido com DDD.");
        }
        if (telefone == null || !telefone.equals(usuario.getTelefone())) {
            usuario.setTelefoneVerificado(false);
        }
        usuario.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        usuario.setTelefone(telefone);
        return usuarioMapper.paraResponse(usuarioRepository.save(usuario));
    }

    /** Troca de senha: invalida as demais sessões da conta (AT-03). */
    @Transactional
    public void alterarSenha(UsuarioRequest.AlterarSenha dados, HttpServletRequest req) {
        Usuario usuario = carregar(sessaoService.exigirAdmin().id());
        if (!passwordEncoder.matches(dados.senhaAtual(), usuario.getSenhaHash())) {
            auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.ALTERACAO_SENHA, false, req, "senha atual incorreta");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Senha atual incorreta.");
        }
        validarSenhaForte(dados.novaSenha());
        usuario.setSenhaHash(passwordEncoder.encode(dados.novaSenha()));
        usuarioRepository.save(usuario);
        sessaoService.invalidarTodas(TipoConta.ADMIN, usuario.getId(), sessaoService.idSessaoAtual(req));
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.ALTERACAO_SENHA, true, req, null);
    }

    /** Senha forte: 10+ caracteres com maiúscula, minúscula, número e símbolo. */
    public static void validarSenhaForte(String senha) {
        if (senha == null || senha.length() < 10 || senha.length() > 72
                || !senha.matches(".*[A-Z].*") || !senha.matches(".*[a-z].*")
                || !senha.matches(".*\\d.*") || !senha.matches(".*[^A-Za-z0-9].*")) {
            throw new RegraNegocioException(
                    "A senha deve ter de 10 a 72 caracteres, com letra maiúscula, minúscula, número e símbolo.");
        }
    }

    private Usuario carregar(Long id) {
        return usuarioRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Usuário", id));
    }
}
