package br.com.leledacuca.api.pedido.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;

import br.com.leledacuca.api.pedido.service.CalculadoraPedido.ItemEntrada;
import br.com.leledacuca.api.pedido.service.CalculadoraPedido.Promocao;
import br.com.leledacuca.api.pedido.service.CalculadoraPedido.Resultado;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;

/** Regras de valores do pedido e da promoção Marmita do Dia. */
class CalculadoraPedidoTest {

    private static final Promocao MARMITA = new Promocao(1L, new BigDecimal("19.00"), 2);

    private static ItemEntrada marmita(long id, String preco, int qtd) {
        return new ItemEntrada(id, "Marmita " + id, new BigDecimal(preco), qtd, true, null);
    }

    private static ItemEntrada bebida(String preco, int qtd) {
        return new ItemEntrada(99L, "Refrigerante", new BigDecimal(preco), qtd, false, null);
    }

    @Test
    void umaMarmitaMantemPrecoNormal() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "24.90", 1)), MARMITA, null, null);
        assertEquals(new BigDecimal("24.90"), r.subtotal());
        assertEquals(new BigDecimal("24.90"), r.valorTotal());
        assertFalse(r.promocaoAplicada());
        assertNull(r.itens().get(0).promocaoId());
    }

    @Test
    void duasMarmitasDiferentesSaemPorDezenoveCada() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "24.90", 1), marmita(2, "22.00", 1)), MARMITA,
                null, null);
        assertEquals(new BigDecimal("38.00"), r.subtotal());
        assertTrue(r.promocaoAplicada());
        assertEquals(new BigDecimal("5.90"), r.itens().get(0).descontoUnitario());
        assertEquals(new BigDecimal("3.00"), r.itens().get(1).descontoUnitario());
        assertEquals(Long.valueOf(1L), r.itens().get(0).promocaoId());
    }

    @Test
    void itensNaoElegiveisNaoContamNemRecebemDesconto() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "24.90", 1), bebida("6.00", 2)), MARMITA, null,
                null);
        assertFalse(r.promocaoAplicada());
        assertEquals(new BigDecimal("36.90"), r.subtotal());
    }

    @Test
    void promocaoNuncaAumentaPreco() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "17.50", 2)), MARMITA, null, null);
        assertEquals(new BigDecimal("35.00"), r.subtotal());
        assertEquals(new BigDecimal("0.00"), r.itens().get(0).descontoUnitario());
        assertNull(r.itens().get(0).promocaoId());
    }

    @Test
    void semPromocaoVigenteNaoHaDesconto() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "24.90", 3)), null, null, null);
        assertEquals(new BigDecimal("74.70"), r.subtotal());
    }

    @Test
    void totalEhItensMenosDescontoGeralMaisTaxa() {
        Resultado r = CalculadoraPedido.calcular(List.of(marmita(1, "24.90", 2), bebida("6.00", 1)), MARMITA,
                new BigDecimal("4.00"), new BigDecimal("5.00"));
        // 2 x 19,00 + 6,00 = 44,00; - 4,00 + 5,00 = 45,00
        assertEquals(new BigDecimal("44.00"), r.subtotal());
        assertEquals(new BigDecimal("4.00"), r.desconto());
        assertEquals(new BigDecimal("5.00"), r.taxaEntrega());
        assertEquals(new BigDecimal("45.00"), r.valorTotal());
    }

    @Test
    void descontoGeralMaiorQueSubtotalEhRecusado() {
        assertThrows(RegraNegocioException.class, () -> CalculadoraPedido.calcular(List.of(bebida("6.00", 1)), null,
                new BigDecimal("10.00"), null));
    }

    @Test
    void pedidoSemItensEhRecusado() {
        assertThrows(RegraNegocioException.class, () -> CalculadoraPedido.calcular(List.of(), MARMITA, null, null));
    }
}
