package br.com.leledacuca.api.cliente.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cliente.dto.EnderecoRequest;
import br.com.leledacuca.api.cliente.dto.EnderecoResponse;
import br.com.leledacuca.api.cliente.entity.Endereco;
import br.com.leledacuca.api.cliente.mapper.EnderecoMapper;
import br.com.leledacuca.api.cliente.repository.EnderecoRepository;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;

/**
 * Endereços do cliente. Exclusão lógica (o pedido guarda cópia histórica do endereço em "entregas").
 * Apenas um endereço principal ativo por cliente.
 */
@Service
public class EnderecoService {

    private final EnderecoRepository enderecoRepository;
    private final EnderecoMapper enderecoMapper;
    private final ClienteService clienteService;

    public EnderecoService(EnderecoRepository enderecoRepository, EnderecoMapper enderecoMapper,
            ClienteService clienteService) {
        this.enderecoRepository = enderecoRepository;
        this.enderecoMapper = enderecoMapper;
        this.clienteService = clienteService;
    }

    @Transactional(readOnly = true)
    public List<EnderecoResponse> listar(Long clienteId) {
        clienteService.carregarAtivo(clienteId);
        return enderecoRepository.findByClienteIdAndAtivoTrueOrderByPrincipalDescIdAsc(clienteId).stream()
                .map(enderecoMapper::paraResponse)
                .toList();
    }

    @Transactional
    public EnderecoResponse criar(Long clienteId, EnderecoRequest dados) {
        clienteService.carregarAtivo(clienteId);
        boolean primeiro = enderecoRepository.findByClienteIdAndAtivoTrueOrderByPrincipalDescIdAsc(clienteId).isEmpty();
        boolean principal = primeiro || Boolean.TRUE.equals(dados.principal());
        if (principal) {
            enderecoRepository.desmarcarPrincipal(clienteId);
        }
        Endereco endereco = new Endereco();
        endereco.setClienteId(clienteId);
        enderecoMapper.copiar(dados, endereco);
        endereco.setPrincipal(principal);
        return enderecoMapper.paraResponse(enderecoRepository.save(endereco));
    }

    @Transactional
    public EnderecoResponse atualizar(Long clienteId, Long enderecoId, EnderecoRequest dados) {
        if (Boolean.TRUE.equals(dados.principal())) {
            enderecoRepository.desmarcarPrincipal(clienteId);
        }
        Endereco endereco = carregar(clienteId, enderecoId);
        enderecoMapper.copiar(dados, endereco);
        if (Boolean.TRUE.equals(dados.principal())) {
            endereco.setPrincipal(true);
        }
        return enderecoMapper.paraResponse(enderecoRepository.save(endereco));
    }

    @Transactional
    public EnderecoResponse definirPrincipal(Long clienteId, Long enderecoId) {
        carregar(clienteId, enderecoId);
        enderecoRepository.desmarcarPrincipal(clienteId);
        Endereco endereco = carregar(clienteId, enderecoId);
        endereco.setPrincipal(true);
        return enderecoMapper.paraResponse(enderecoRepository.save(endereco));
    }

    @Transactional
    public void remover(Long clienteId, Long enderecoId) {
        Endereco endereco = carregar(clienteId, enderecoId);
        endereco.setAtivo(false);
        endereco.setPrincipal(false);
        enderecoRepository.save(endereco);
    }

    /** Usado pelo checkout: endereço ativo pertencente ao cliente. */
    @Transactional(readOnly = true)
    public Endereco carregar(Long clienteId, Long enderecoId) {
        return enderecoRepository.findByIdAndClienteIdAndAtivoTrue(enderecoId, clienteId)
                .orElseThrow(() -> RecursoNaoEncontradoException.de("Endereço", enderecoId));
    }
}
