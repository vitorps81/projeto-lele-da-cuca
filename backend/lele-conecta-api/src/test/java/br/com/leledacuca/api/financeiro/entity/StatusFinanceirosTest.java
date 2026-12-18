package br.com.leledacuca.api.financeiro.entity;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class StatusFinanceirosTest {

    @Test
    void pagamentosQueRepresentamDinheiroRecebido() {
        assertTrue(Pagamento.Status.PAGO.recebido());
        assertTrue(Pagamento.Status.PARCIALMENTE_ESTORNADO.recebido());
        assertFalse(Pagamento.Status.PENDENTE.recebido());
        assertFalse(Pagamento.Status.CANCELADO.recebido());
    }

    @Test
    void entradasESaidasDoCaixa() {
        assertTrue(MovimentacaoCaixa.Tipo.RECEBIMENTO.entrada());
        assertTrue(MovimentacaoCaixa.Tipo.SUPRIMENTO.entrada());
        assertFalse(MovimentacaoCaixa.Tipo.SANGRIA.entrada());
        assertFalse(MovimentacaoCaixa.Tipo.ESTORNO.entrada());
    }
}
