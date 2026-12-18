package br.com.leledacuca.api.administracao.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.administracao.dto.CanalVendaResponse;
import br.com.leledacuca.api.administracao.entity.CanalVenda;

@Component
public class CanalVendaMapper {

    public CanalVendaResponse paraResponse(CanalVenda canal) {
        return new CanalVendaResponse(
                canal.getId(),
                canal.getCodigo(),
                canal.getNome(),
                canal.getDescricao(),
                canal.getTipoCanal().name(),
                canal.getUrlExterna(),
                Boolean.TRUE.equals(canal.getAceitaPedidos()),
                Boolean.TRUE.equals(canal.getIntegracaoAtiva()),
                canal.getOrdemExibicao(),
                Boolean.TRUE.equals(canal.getAtivo()));
    }
}
