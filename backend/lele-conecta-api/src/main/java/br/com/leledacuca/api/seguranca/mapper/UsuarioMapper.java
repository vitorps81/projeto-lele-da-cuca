package br.com.leledacuca.api.seguranca.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.seguranca.dto.UsuarioResponse;
import br.com.leledacuca.api.seguranca.entity.Usuario;

@Component
public class UsuarioMapper {

    public UsuarioResponse paraResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getTelefone(),
                Boolean.TRUE.equals(usuario.getEmailVerificado()),
                usuario.getPinHash() != null,
                usuario.getUltimoAcesso());
    }
}
