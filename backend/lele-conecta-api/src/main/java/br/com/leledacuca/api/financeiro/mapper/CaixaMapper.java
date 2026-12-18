package br.com.leledacuca.api.financeiro.mapper;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.financeiro.dto.CaixaResponse;
import br.com.leledacuca.api.financeiro.entity.Caixa;
import br.com.leledacuca.api.financeiro.entity.MovimentacaoCaixa;

@Component
public class CaixaMapper {

    /** Totais por tipo na ordem: recebimentos, suprimentos, sangrias, estornos. */
    public CaixaResponse paraResponse(Caixa c, BigDecimal[] totais, List<MovimentacaoCaixa> movimentos) {
        BigDecimal saldoCalculado = c.getSaldoInicial().add(totais[0]).add(totais[1]).subtract(totais[2])
                .subtract(totais[3]);
        return new CaixaResponse(c.getId(), c.getDataReferencia(), c.getPeriodo().name(), c.getStatus().name(),
                c.getSaldoInicial(), totais[0], totais[1], totais[2], totais[3], saldoCalculado, c.getSaldoEsperado(),
                c.getSaldoInformado(), c.getDiferenca(), c.getObservacoes(), c.getAbertoEm(), c.getFechadoEm(),
                movimentos == null ? null : movimentos.stream().map(this::movimento).toList());
    }

    private CaixaResponse.Movimento movimento(MovimentacaoCaixa m) {
        return new CaixaResponse.Movimento(m.getId(), m.getTipoMovimentacao().name(), m.getValor(), m.getDescricao(),
                m.getPagamentoId(), m.getEstornoPagamentoId(), m.getCriadoEm());
    }
}
