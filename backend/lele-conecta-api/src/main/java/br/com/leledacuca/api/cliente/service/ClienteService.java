package br.com.leledacuca.api.cliente.service;

import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cliente.dto.ClienteRequest;
import br.com.leledacuca.api.cliente.dto.ClienteResponse;
import br.com.leledacuca.api.cliente.entity.Cliente;
import br.com.leledacuca.api.cliente.mapper.ClienteMapper;
import br.com.leledacuca.api.cliente.repository.ClienteRepository;
import br.com.leledacuca.api.cliente.repository.EnderecoRepository;
import br.com.leledacuca.api.seguranca.auth.AuditoriaSeguranca;
import br.com.leledacuca.api.seguranca.auth.AuthRequest;
import br.com.leledacuca.api.seguranca.auth.RecuperacaoService;
import br.com.leledacuca.api.seguranca.auth.SessaoService;
import br.com.leledacuca.api.seguranca.auth.UsuarioAutenticado.TipoConta;
import br.com.leledacuca.api.shared.dto.PaginaResponse;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;
import jakarta.servlet.http.HttpServletRequest;

/**
 * Clientes: conta própria (cadastro com verificação de e-mail) e cadastro manual pela loja.
 * Cliente pode pedir sem conta; o telefone é exigido apenas para entrega própria.
 */
@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final EnderecoRepository enderecoRepository;
    private final ClienteMapper clienteMapper;
    private final PasswordEncoder passwordEncoder;
    private final RecuperacaoService recuperacaoService;
    private final SessaoService sessaoService;
    private final AuditoriaSeguranca auditoria;

    public ClienteService(ClienteRepository clienteRepository, EnderecoRepository enderecoRepository,
            ClienteMapper clienteMapper, PasswordEncoder passwordEncoder, RecuperacaoService recuperacaoService,
            SessaoService sessaoService, AuditoriaSeguranca auditoria) {
        this.clienteRepository = clienteRepository;
        this.enderecoRepository = enderecoRepository;
        this.clienteMapper = clienteMapper;
        this.passwordEncoder = passwordEncoder;
        this.recuperacaoService = recuperacaoService;
        this.sessaoService = sessaoService;
        this.auditoria = auditoria;
    }

    // ------------------------------------------------------------ Conta do cliente (Web Site App)

    @Transactional
    public void cadastrarConta(AuthRequest.CadastroCliente dados, HttpServletRequest req) {
        String email = NormalizacaoUtil.email(dados.email());
        if (!NormalizacaoUtil.emailValido(email)) {
            throw new RegraNegocioException("Informe um e-mail válido.");
        }
        validarSenhaCliente(dados.senha());
        String telefone = validarTelefone(dados.telefone());

        Cliente cliente = clienteRepository.buscarPorEmail(email).orElse(null);
        if (cliente != null && (cliente.possuiConta() || !Boolean.TRUE.equals(cliente.getAtivo()))) {
            throw new ConflitoException("Já existe uma conta com este e-mail. Use a opção de recuperar senha.");
        }
        if (cliente == null) {
            // Cliente novo. Se já existia cadastro manual com este e-mail, a conta é vinculada a ele
            // (só passa a autenticar depois de verificar o e-mail).
            cliente = new Cliente();
            cliente.setEmail(email);
        }
        cliente.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        if (telefone != null) {
            cliente.setTelefone(telefone);
        }
        cliente.setSenhaHash(passwordEncoder.encode(dados.senha()));
        cliente.setEmailVerificado(false);
        cliente = clienteRepository.save(cliente);

        auditoria.registrarNaTransacao(null, cliente.getId(), AuditoriaSeguranca.CADASTRO_CLIENTE, true, req, null);
        recuperacaoService.enviarVerificacaoEmail(cliente);
    }

    @Transactional(readOnly = true)
    public ClienteResponse perfilProprio() {
        return clienteMapper.paraResponse(carregarAtivo(sessaoService.exigirCliente().id()));
    }

    @Transactional
    public ClienteResponse atualizarPerfilProprio(ClienteRequest dados) {
        Cliente cliente = carregarAtivo(sessaoService.exigirCliente().id());
        String telefone = validarTelefone(dados.telefone());
        if (telefone == null || !telefone.equals(cliente.getTelefone())) {
            cliente.setTelefoneVerificado(false);
        }
        cliente.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        cliente.setTelefone(telefone);
        // TODO decisão futura: troca de e-mail pelo próprio cliente exige novo fluxo de verificação.
        return clienteMapper.paraResponse(clienteRepository.save(cliente));
    }

    @Transactional
    public void alterarSenhaPropria(ClienteRequest.AlterarSenha dados, HttpServletRequest req) {
        Cliente cliente = carregarAtivo(sessaoService.exigirCliente().id());
        if (!passwordEncoder.matches(dados.senhaAtual(), cliente.getSenhaHash())) {
            auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.ALTERACAO_SENHA, false, req, "senha atual incorreta");
            throw new RegraNegocioException(HttpStatus.UNAUTHORIZED, "Senha atual incorreta.");
        }
        validarSenhaCliente(dados.novaSenha());
        cliente.setSenhaHash(passwordEncoder.encode(dados.novaSenha()));
        clienteRepository.save(cliente);
        sessaoService.invalidarTodas(TipoConta.CLIENTE, cliente.getId(), sessaoService.idSessaoAtual(req));
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.ALTERACAO_SENHA, true, req, null);
    }

    /**
     * LGPD: o cliente pode encerrar a conta. Os dados pessoais são anonimizados e os pedidos
     * permanecem apenas com o histórico comercial.
     * TODO decisão pendente: política de retenção LGPD (prazo e dados mantidos nos pedidos).
     */
    @Transactional
    public void encerrarPropriaConta(HttpServletRequest req) {
        Cliente cliente = carregarAtivo(sessaoService.exigirCliente().id());
        cliente.setNome("Cliente removido");
        cliente.setEmail(null);
        cliente.setTelefone(null);
        cliente.setSenhaHash(null);
        cliente.setEmailVerificado(false);
        cliente.setTelefoneVerificado(false);
        cliente.setAtivo(false);
        clienteRepository.save(cliente);
        enderecoRepository.desativarTodos(cliente.getId());
        auditoria.registrar(null, cliente.getId(), AuditoriaSeguranca.CONTA_REMOVIDA, true, req, null);
        sessaoService.invalidarTodas(TipoConta.CLIENTE, cliente.getId(), null);
        sessaoService.encerrar(req);
    }

    // ------------------------------------------------------------ Gestão pela loja

    @Transactional(readOnly = true)
    public PaginaResponse<ClienteResponse> pesquisar(String busca, boolean somenteAtivos, Pageable pageable) {
        String termo = NormalizacaoUtil.busca(busca);
        String digitos = NormalizacaoUtil.somenteDigitos(busca);
        return PaginaResponse.de(
                clienteRepository.pesquisar(termo, digitos == null ? "" : digitos, somenteAtivos, pageable),
                clienteMapper::paraResponse);
    }

    @Transactional(readOnly = true)
    public ClienteResponse obter(Long id) {
        return clienteMapper.paraResponse(carregar(id));
    }

    /** Cadastro manual genérico (cliente sem conta, ex.: atendimento por telefone ou no balcão). */
    @Transactional
    public ClienteResponse criarManual(ClienteRequest dados) {
        Cliente cliente = new Cliente();
        aplicarDadosManuais(cliente, dados);
        return clienteMapper.paraResponse(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteResponse atualizar(Long id, ClienteRequest dados) {
        Cliente cliente = carregar(id);
        if (cliente.possuiConta()) {
            // Conta própria: a loja não altera o e-mail usado para autenticação.
            String telefone = validarTelefone(dados.telefone());
            cliente.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
            cliente.setTelefone(telefone);
        } else {
            aplicarDadosManuais(cliente, dados);
        }
        return clienteMapper.paraResponse(clienteRepository.save(cliente));
    }

    @Transactional
    public ClienteResponse alterarAtivo(Long id, boolean ativo) {
        Cliente cliente = carregar(id);
        cliente.setAtivo(ativo);
        if (!ativo) {
            sessaoService.invalidarTodas(TipoConta.CLIENTE, id, null);
        }
        return clienteMapper.paraResponse(clienteRepository.save(cliente));
    }

    public Cliente carregarAtivo(Long id) {
        Cliente cliente = carregar(id);
        if (!Boolean.TRUE.equals(cliente.getAtivo())) {
            throw RecursoNaoEncontradoException.de("Cliente", id);
        }
        return cliente;
    }

    public Cliente carregar(Long id) {
        return clienteRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Cliente", id));
    }

    // ------------------------------------------------------------ Validações

    /** Senha do cliente: 8 a 72 caracteres, com pelo menos uma letra e um número. */
    public static void validarSenhaCliente(String senha) {
        if (senha == null || senha.length() < 8 || senha.length() > 72
                || !senha.matches(".*[A-Za-z].*") || !senha.matches(".*\\d.*")) {
            throw new RegraNegocioException("A senha deve ter de 8 a 72 caracteres, com letras e números.");
        }
    }

    private void aplicarDadosManuais(Cliente cliente, ClienteRequest dados) {
        String telefone = validarTelefone(dados.telefone());
        String email = NormalizacaoUtil.email(dados.email());
        if (email != null && !NormalizacaoUtil.emailValido(email)) {
            throw new RegraNegocioException("Informe um e-mail válido.");
        }
        if (email != null && cliente.getId() != null && clienteRepository.existeEmailEmOutroCliente(email, cliente.getId())
                || email != null && cliente.getId() == null && clienteRepository.buscarPorEmail(email).isPresent()) {
            throw new ConflitoException("Este e-mail já está cadastrado.");
        }
        if (telefone != null) {
            clienteRepository.findFirstByTelefoneAndAtivoTrue(telefone)
                    .filter(outro -> !outro.getId().equals(cliente.getId()))
                    .ifPresent(outro -> {
                        throw new ConflitoException("Este telefone já está cadastrado.");
                    });
        }
        cliente.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        cliente.setTelefone(telefone);
        cliente.setEmail(email);
    }

    private static String validarTelefone(String telefone) {
        String digitos = NormalizacaoUtil.somenteDigitos(telefone);
        if (digitos != null && !NormalizacaoUtil.telefoneValido(digitos)) {
            throw new RegraNegocioException("Informe um telefone válido com DDD.");
        }
        return digitos;
    }
}
