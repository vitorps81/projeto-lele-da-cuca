package br.com.leledacuca.api.financeiro.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.financeiro.dto.RepassePlataformaResponse;
import br.com.leledacuca.api.financeiro.entity.RepassePlataforma;

@Component
public class RepassePlataformaMapper {

    public RepassePlataformaResponse paraResponse(RepassePlataforma r) {
        return new RepassePlataformaResponse(r.getId(), r.getCanalVenda().getCodigo(), r.getCanalVenda().getNome(),
                r.getReferenciaExterna(), r.getPeriodoInicio(), r.getPeriodoFim(), r.getValorBruto(),
                r.getValorTaxas(), r.getValorAjustes(), r.getValorLiquido(), r.getStatus().name(),
                r.getDataPrevista(), r.getRecebidoEm(), r.getObservacoes());
    }
}
