package br.com.leledacuca.api.seguranca.auth;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.function.Consumer;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cliente.entity.Cliente;
import br.com.leledacuca.api.cliente.entity.RecuperacaoSenhaCliente;
import br.com.leledacuca.api.cliente.entity.VerificacaoEmailCliente;
import br.com.leledacuca.api.cliente.repository.ClienteRepository;
import br.com.leledacuca.api.cliente.repository.RecuperacaoSenhaClienteRepository;
import br.com.leledacuca.api.cliente.repository.VerificacaoEmailClienteRepository;
import br.com.leledacuca.api.cliente.service.ClienteService;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.integracao.mensagem.EnvioMensagemGateway;
import br.com.leledacuca.api.integracao.mensagem.EnvioMensagemGateway.Finalidade;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado.TipoConta;
import br.com.leledacuca.api.seguranca.entity.CodigoSeguranca;
import br.com.leledacuca.api.seguranca.entity.RecuperacaoSenha;
import br.com.leledacuca.api.seguranca.entity.Usuario;
import br.com.leledacuca.api.seguranca.repository.RecuperacaoSenhaRepository;
import br.com.leledacuca.api.seguranca.repository.UsuarioRepository;
import br.com.leledacuca.api.seguranca.service.UsuarioService;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.HashUtil;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;
import jakarta.servlet.http.HttpServletRequest;

/**
 * Recuperação de senha (admin e clientes) e verificação de e-mail de clientes.
 * Regras: código de 6 dígitos, validade de 10 minutos, 5 tentativas, reenvio após 60 segundos,
 * HMAC com segredo externo (AT-02), uso único e revogação dos anteriores (AJ02),
 * envio apenas para contato verificado (AT-01 / AJ01).
 * As respostas de solicitação são sempre genéricas para não revelar se o e-mail existe.
 */
@Service
public class RecuperacaoService {

    public static final Duration VALIDADE = Duration.ofMinutes(10);
    public static final Duration INTERVALO_REENVIO = Duration.ofSeconds(60);
    public static final int MAX_TENTATIVAS = 5;
    private static final String CANAL_EMAIL = "EMAIL";

    private final UsuarioRepository usuarioRepository;
    private final RecuperacaoSenhaRepository recuperacaoSenhaRepository;
    private final ClienteRepository clienteRepository;
    private final RecuperacaoSenhaClienteRepository recuperacaoClienteRepository;
    private final VerificacaoEmailClienteRepository verificacaoEmailRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;
    private final EnvioMensagemGateway envioMensagem;
    private final AuditoriaSeguranca auditoria;
    private final String segredoHmac;

    public RecuperacaoService(UsuarioRepository usuarioRepository,
            RecuperacaoSenhaRepository recuperacaoSenhaRepository,
            ClienteRepository clienteRepository,
            RecuperacaoSenhaClienteRepository recuperacaoClienteRepository,
            VerificacaoEmailClienteRepository verificacaoEmailRepository,
            PasswordEncoder passwordEncoder,
            SessaoService sessaoService,
            EnvioMensagemGateway envioMensagem,
            AuditoriaSeguranca auditoria,
            AppProperties propriedades) {
        this.usuarioRepository = usuarioRepository;
        this.recuperacaoSenhaRepository = recuperacaoSenhaRepository;
        this.clienteRepository = clienteRepository;
        this.recuperacaoClienteRepository = recuperacaoClienteRepository;
        this.verificacaoEmailRepository = verificacaoEmailRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
        this.envioMensagem = envioMensagem;
        this.auditoria = auditoria;
        String segredo = propriedades.seguranca().hmacSegredo();
        if (segredo == null || segredo.length() < 32) {
            throw new IllegalStateException(
                    "Configure APP_HMAC_SEGREDO (app.seguranca.hmac-segredo) com pelo menos 32 caracteres.");
        }
        this.segredoHmac = segredo;
    }

    // ---------------------------------------------------------------- Administrador

    @Transactional
    public void solicitarRecuperacaoAdmin(String email, HttpServletRequest req) {
        Optional<Usuario> encontrado = usuarioRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()) && Boolean.TRUE.equals(u.getEmailVerificado()));
        if (encontrado.isEmpty()) {
            auditoria.registrar(null, null, AuditoriaSeguranca.RECUPERACAO_SOLICITADA, false, req, "admin: conta não elegível");
            return;
        }
        Usuario usuario = encontrado.get();
        Optional<RecuperacaoSenha> ativo = recuperacaoSenhaRepository.buscarAtivo(usuario.getId());
        if (ativo.isPresent() && dentroDoIntervaloDeReenvio(ativo.get())) {
            return;
        }
        OffsetDateTime agora = OffsetDateTime.now();
        recuperacaoSenhaRepository.revogarAtivos(usuario.getId(), agora);

        String codigo = HashUtil.codigoNumerico(6);
        RecuperacaoSenha registro = new RecuperacaoSenha();
        registro.setUsuarioId(usuario.getId());
        registro.setCanalEnvio(CANAL_EMAIL);
        registro.setTokenHash(hmac(Finalidade.RECUPERACAO_SENHA_ADMIN, usuario.getId(), codigo));
        registro.setExpiraEm(agora.plus(VALIDADE));
        recuperacaoSenhaRepository.save(registro);

        envioMensagem.enviarCodigo(usuario.getEmail(), Finalidade.RECUPERACAO_SENHA_ADMIN, codigo);
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.RECUPERACAO_SOLICITADA, true, req, "admin");
    }

    @Transactional(noRollbackFor = RegraNegocioException.class)
    public void confirmarRecuperacaoAdmin(String email, String codigo, String novaSenha, HttpServletRequest req) {
        UsuarioService.validarSenhaForte(novaSenha);
        Usuario usuario = usuarioRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
                .orElseThrow(RecuperacaoService::codigoInvalido);
        RecuperacaoSenha registro = recuperacaoSenhaRepository.buscarAtivo(usuario.getId())
                .orElseThrow(RecuperacaoService::codigoInvalido);

        validarCodigo(registro, Finalidade.RECUPERACAO_SENHA_ADMIN, usuario.getId(), codigo,
                recuperacaoSenhaRepository::save, () -> auditoria.registrar(usuario.getId(), null,
                        AuditoriaSeguranca.RECUPERACAO_CONFIRMADA, false, req, "admin: código inválido"));

        usuario.setSenhaHash(passwordEncoder.encode(novaSenha));
        usuarioRepository.save(usuario);
        sessaoService.invalidarTodas(TipoConta.ADMIN, usuario.getId(), null);
        auditoria.registrar(usuario.getId(), null, AuditoriaSeguranca.RECUPERACAO_CONFIRMADA, true, req, "admin");
    }

    // ---------------------------------------------------------------- Clientes: recuperação

    @Transactional
    public void solicitarRecuperacaoCliente(String email, HttpServletRequest req) {
        Optional<Cliente> encontrado = clienteRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()) && c.possuiConta()
                        && Boolean.TRUE.equals(c.getEmailVerificado()));
        if (encontrado.isEmpty()) {
            auditoria.registrar(null, null, AuditoriaSeguranca.RECUPERACAO_SOLICITADA, false, req, "cliente: conta não elegível");
            return;
        }
        Cliente cliente = encontrado.get();
        Optional<RecuperacaoSenhaCliente> ativo = recuperacaoClienteRepository.buscarAtivo(cliente.getId());
        if (ativo.isPresent() && dentroDoIntervaloDeReenvio(ativo.get())) {
            return;
        }
        OffsetDateTime agora = OffsetDateTime.now();
        recuperacaoClienteRepository.revogarAtivos(cliente.getId(), agora);

        String codigo = HashUtil.codigoNumerico(6);
        RecuperacaoSenhaCliente registro = new RecuperacaoSenhaCliente();
        registro.setClienteId(cliente.getId());
        registro.setCanalEnvio(CANAL_EMAIL);
        registro.setTokenHash(hmac(Finalidade.RECUPERACAO_SENHA_CLIENTE, cliente.getId(), codigo));
        registro.setExpiraEm(agora.plus(VALIDADE));
        recuperacaoClienteRepository.save(registro);

        envioMensagem.enviarCodigo(cliente.getEmail(), Finalidade.RECUPERACAO_SENHA_CLIENTE, codigo);
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.RECUPERACAO_SOLICITADA, true, req, "cliente");
    }

    @Transactional(noRollbackFor = RegraNegocioException.class)
    public void confirmarRecuperacaoCliente(String email, String codigo, String novaSenha, HttpServletRequest req) {
        ClienteService.validarSenhaCliente(novaSenha);
        Cliente cliente = clienteRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()) && c.possuiConta())
                .orElseThrow(RecuperacaoService::codigoInvalido);
        RecuperacaoSenhaCliente registro = recuperacaoClienteRepository.buscarAtivo(cliente.getId())
                .orElseThrow(RecuperacaoService::codigoInvalido);

        validarCodigo(registro, Finalidade.RECUPERACAO_SENHA_CLIENTE, cliente.getId(), codigo,
                recuperacaoClienteRepository::save, () -> auditoria.registrar(null, cliente.getId(),
                        AuditoriaSeguranca.RECUPERACAO_CONFIRMADA, false, req, "cliente: código inválido"));

        cliente.setSenhaHash(passwordEncoder.encode(novaSenha));
        clienteRepository.save(cliente);
        sessaoService.invalidarTodas(TipoConta.CLIENTE, cliente.getId(), null);
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.RECUPERACAO_CONFIRMADA, true, req, "cliente");
    }

    // ---------------------------------------------------------------- Clientes: verificação de e-mail

    /** Gera e envia o código de verificação (chamado no cadastro e no reenvio). */
    @Transactional
    public void enviarVerificacaoEmail(Cliente cliente) {
        if (cliente.getEmail() == null || Boolean.TRUE.equals(cliente.getEmailVerificado())) {
            return;
        }
        Optional<VerificacaoEmailCliente> ativo = verificacaoEmailRepository.buscarAtivo(cliente.getId());
        if (ativo.isPresent() && dentroDoIntervaloDeReenvio(ativo.get())) {
            return;
        }
        OffsetDateTime agora = OffsetDateTime.now();
        verificacaoEmailRepository.revogarAtivos(cliente.getId(), agora);

        String codigo = HashUtil.codigoNumerico(6);
        VerificacaoEmailCliente registro = new VerificacaoEmailCliente();
        registro.setClienteId(cliente.getId());
        registro.setTokenHash(hmac(Finalidade.VERIFICACAO_EMAIL_CLIENTE, cliente.getId(), codigo));
        registro.setExpiraEm(agora.plus(VALIDADE));
        verificacaoEmailRepository.save(registro);

        envioMensagem.enviarCodigo(cliente.getEmail(), Finalidade.VERIFICACAO_EMAIL_CLIENTE, codigo);
    }

    @Transactional
    public void reenviarVerificacaoEmail(String email) {
        clienteRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()) && c.possuiConta())
                .ifPresent(this::enviarVerificacaoEmail);
    }

    @Transactional(noRollbackFor = RegraNegocioException.class)
    public void confirmarVerificacaoEmail(String email, String codigo, HttpServletRequest req) {
        Cliente cliente = clienteRepository.buscarPorEmail(NormalizacaoUtil.email(email))
                .filter(c -> Boolean.TRUE.equals(c.getAtivo()))
                .orElseThrow(RecuperacaoService::codigoInvalido);
        if (Boolean.TRUE.equals(cliente.getEmailVerificado())) {
            return;
        }
        VerificacaoEmailCliente registro = verificacaoEmailRepository.buscarAtivo(cliente.getId())
                .orElseThrow(RecuperacaoService::codigoInvalido);

        validarCodigo(registro, Finalidade.VERIFICACAO_EMAIL_CLIENTE, cliente.getId(), codigo,
                verificacaoEmailRepository::save, () -> auditoria.registrar(null, cliente.getId(),
                        AuditoriaSeguranca.VERIFICACAO_EMAIL, false, req, "código inválido"));

        cliente.setEmailVerificado(true);
        clienteRepository.save(cliente);
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.VERIFICACAO_EMAIL, true, req, null);
    }

    // ---------------------------------------------------------------- Auxiliares

    /**
     * Valida um código ativo. Em caso de falha, o incremento de tentativas é gravado
     * (os métodos públicos usam noRollbackFor = RegraNegocioException).
     */
    private <T extends CodigoSeguranca> void validarCodigo(T registro, Finalidade finalidade, Long contaId,
            String codigo, Consumer<T> salvar, Runnable aoFalhar) {
        OffsetDateTime agora = OffsetDateTime.now();
        if (agora.isAfter(registro.getExpiraEm())) {
            registro.setRevogadoEm(agora);
            salvar.accept(registro);
            throw new RegraNegocioException("Código expirado. Solicite um novo código.");
        }
        if (registro.getTentativas() >= MAX_TENTATIVAS) {
            registro.setRevogadoEm(agora);
            salvar.accept(registro);
            throw new RegraNegocioException(HttpStatus.TOO_MANY_REQUESTS,
                    "Limite de tentativas excedido. Solicite um novo código.");
        }
        String codigoLimpo = codigo == null ? "" : codigo.trim();
        if (!codigoLimpo.matches("\\d{6}")
                || !HashUtil.iguais(registro.getTokenHash(), hmac(finalidade, contaId, codigoLimpo))) {
            int tentativas = registro.getTentativas() + 1;
            registro.setTentativas(tentativas);
            if (tentativas >= MAX_TENTATIVAS) {
                registro.setRevogadoEm(agora);
            }
            salvar.accept(registro);
            aoFalhar.run();
            throw codigoInvalido();
        }
        registro.setUtilizadoEm(agora);
        salvar.accept(registro);
    }

    private boolean dentroDoIntervaloDeReenvio(CodigoSeguranca registro) {
        return registro.getCriadoEm() != null
                && registro.getCriadoEm().isAfter(OffsetDateTime.now().minus(INTERVALO_REENVIO));
    }

    private String hmac(Finalidade finalidade, Long contaId, String codigo) {
        return HashUtil.hmacSha256Hex(segredoHmac, finalidade.name() + ":" + contaId + ":" + codigo);
    }

    private static RegraNegocioException codigoInvalido() {
        return new RegraNegocioException("Código inválido ou expirado.");
    }
}
