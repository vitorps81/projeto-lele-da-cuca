package br.com.leledacuca.api.cardapio.entity;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import br.com.leledacuca.api.shared.dominio.Periodo;

class PromocaoEProdutoTest {

    @Test
    void promocaoVigenteRespeitaAtivoEPeriodo() {
        Promocao promocao = new Promocao();
        promocao.setAtivo(true);
        promocao.setDataInicio(LocalDate.of(2026, 12, 1));
        promocao.setDataFim(LocalDate.of(2026, 12, 31));
        assertTrue(promocao.vigenteEm(LocalDate.of(2026, 12, 17)));
        assertFalse(promocao.vigenteEm(LocalDate.of(2027, 1, 1)));
        promocao.setAtivo(false);
        assertFalse(promocao.vigenteEm(LocalDate.of(2026, 12, 17)));
    }

    @Test
    void promocaoSemDatasValeSempreQueAtiva() {
        Promocao promocao = new Promocao();
        promocao.setAtivo(true);
        assertTrue(promocao.vigenteEm(LocalDate.of(2030, 5, 5)));
    }

    @Test
    void periodoDeVendaDoProduto() {
        assertTrue(Produto.PeriodoVenda.AMBOS.atende(Periodo.JANTAR));
        assertTrue(Produto.PeriodoVenda.ALMOCO.atende(Periodo.ALMOCO));
        assertFalse(Produto.PeriodoVenda.ALMOCO.atende(Periodo.JANTAR));
    }
}
