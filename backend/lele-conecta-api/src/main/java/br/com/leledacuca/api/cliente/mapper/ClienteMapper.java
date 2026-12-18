package br.com.leledacuca.api.cliente.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.cliente.dto.ClienteResponse;
import br.com.leledacuca.api.cliente.entity.Cliente;

@Component
public class ClienteMapper {

    public ClienteResponse paraResponse(Cliente cliente) {
        return new ClienteResponse(
                cliente.getId(),
                cliente.getNome(),
                cliente.getTelefone(),
                cliente.getEmail(),
                Boolean.TRUE.equals(cliente.getEmailVerificado()),
                cliente.possuiConta(),
                Boolean.TRUE.equals(cliente.getAtivo()),
                cliente.getUltimoAcesso(),
                cliente.getCriadoEm());
    }
}
