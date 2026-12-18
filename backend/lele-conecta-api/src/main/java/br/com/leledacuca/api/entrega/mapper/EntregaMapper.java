package br.com.leledacuca.api.entrega.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.entrega.dto.EntregaResponse;
import br.com.leledacuca.api.entrega.entity.Entrega;

@Component
public class EntregaMapper {

    public EntregaResponse paraResponse(Entrega e) {
        return new EntregaResponse(e.getId(), e.getPedidoId(), e.getTipoEntrega().name(), e.getNomeDestinatario(),
                e.getTelefoneDestinatario(), e.getCep(), e.getLogradouro(), e.getNumero(), e.getComplemento(),
                e.getBairro(), e.getCidade(), e.getEstado(), e.getReferencia(), e.getObservacoes(),
                e.getDistanciaKm(), e.getSaiuParaEntregaEm(), e.getEntregueEm());
    }
}
