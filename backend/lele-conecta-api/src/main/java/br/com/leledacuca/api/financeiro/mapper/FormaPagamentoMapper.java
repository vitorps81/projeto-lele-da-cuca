package br.com.leledacuca.api.financeiro.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.financeiro.dto.FormaPagamentoResponse;
import br.com.leledacuca.api.financeiro.entity.FormaPagamento;

@Component
public class FormaPagamentoMapper {

    public FormaPagamentoResponse paraResponse(FormaPagamento f) {
        return new FormaPagamentoResponse(f.getId(), f.getCodigo(), f.getNome(), f.getDescricao(),
                Boolean.TRUE.equals(f.getPermiteTroco()), f.getOrdemExibicao(), Boolean.TRUE.equals(f.getAtivo()));
    }
}
