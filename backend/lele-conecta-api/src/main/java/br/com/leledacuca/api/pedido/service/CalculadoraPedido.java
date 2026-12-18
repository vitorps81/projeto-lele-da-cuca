package br.com.leledacuca.api.pedido.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import br.com.leledacuca.api.shared.exception.RegraNegocioException;

/**
 * Cálculo dos valores do pedido, independente do banco de dados.
 * Total = subtotal após descontos unitários - desconto geral + taxa de entrega.
 */
public final class CalculadoraPedido {

    private static final BigDecimal VALOR_MAXIMO = new BigDecimal("99999999.99");

    private CalculadoraPedido() {
    }

    public record ItemEntrada(Long produtoId, String nome, BigDecimal precoUnitario, int quantidade,
            boolean elegivelMarmita, String observacoes) {
    }

    public record Promocao(Long id, BigDecimal precoPromocional, int quantidadeMinima) {
    }

    public record ItemCalculado(Long produtoId, String nome, int quantidade, BigDecimal precoUnitario,
            BigDecimal descontoUnitario, BigDecimal valorTotal, Long promocaoId,
            boolean elegivelMarmita, String observacoes) {
    }

    public record Resultado(List<ItemCalculado> itens, BigDecimal subtotal, BigDecimal desconto,
            BigDecimal taxaEntrega, BigDecimal valorTotal, boolean promocaoAplicada) {
    }

    public static Resultado calcular(List<ItemEntrada> itens, Promocao promocao, BigDecimal descontoGeral,
            BigDecimal taxaEntrega) {

        if (itens == null || itens.isEmpty()) {
            throw new RegraNegocioException("O pedido precisa de pelo menos um item.");
        }

        if (promocao != null && (promocao.quantidadeMinima() <= 0
                || promocao.precoPromocional() == null
                || promocao.precoPromocional().signum() < 0)) {
            throw new RegraNegocioException("Condições promocionais inválidas.");
        }

        for (ItemEntrada item : itens) {
            if (item.quantidade() <= 0) {
                throw new RegraNegocioException("Quantidade inválida para " + item.nome() + ".");
            }
            if (item.precoUnitario() == null || item.precoUnitario().signum() < 0) {
                throw new RegraNegocioException("Preço inválido para " + item.nome() + ".");
            }
        }

        int unidadesElegiveis = itens.stream()
                .filter(ItemEntrada::elegivelMarmita)
                .mapToInt(ItemEntrada::quantidade)
                .sum();

        boolean aplicar = promocao != null && unidadesElegiveis >= promocao.quantidadeMinima();

        List<ItemCalculado> calculados = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO.setScale(2);
        boolean algumDesconto = false;

        for (ItemEntrada item : itens) {
            BigDecimal preco = dinheiro(item.precoUnitario());
            BigDecimal descontoUnitario = BigDecimal.ZERO.setScale(2);
            Long promocaoId = null;

            validarLimite(preco);

            if (aplicar && item.elegivelMarmita()) {
                BigDecimal diferenca = preco.subtract(dinheiro(promocao.precoPromocional()));

                if (diferenca.signum() > 0) {
                    descontoUnitario = diferenca;
                    promocaoId = promocao.id();
                    algumDesconto = true;
                }
            }

            BigDecimal valorItem = dinheiro(
                    preco.subtract(descontoUnitario)
                            .multiply(BigDecimal.valueOf(item.quantidade())));

            validarLimite(valorItem);

            subtotal = subtotal.add(valorItem);
            validarLimite(subtotal);

            calculados.add(new ItemCalculado(
                    item.produtoId(),
                    item.nome(),
                    item.quantidade(),
                    preco,
                    descontoUnitario,
                    valorItem,
                    promocaoId,
                    item.elegivelMarmita(),
                    item.observacoes()));
        }

        BigDecimal desconto = dinheiro(descontoGeral == null ? BigDecimal.ZERO : descontoGeral);

        if ((descontoGeral != null && descontoGeral.signum() < 0)
                || desconto.compareTo(subtotal) > 0) {
            throw new RegraNegocioException(
                    "O desconto geral deve estar entre zero e o subtotal do pedido.");
        }

        BigDecimal taxa = dinheiro(taxaEntrega == null ? BigDecimal.ZERO : taxaEntrega);

        if (taxaEntrega != null && taxaEntrega.signum() < 0) {
            throw new RegraNegocioException("Taxa de entrega inválida.");
        }

        validarLimite(taxa);

        BigDecimal total = subtotal.subtract(desconto).add(taxa);
        validarLimite(total);

        return new Resultado(
                List.copyOf(calculados),
                subtotal,
                desconto,
                taxa,
                total,
                algumDesconto);
    }

    private static void validarLimite(BigDecimal valor) {
        if (valor.compareTo(VALOR_MAXIMO) > 0) {
            throw new RegraNegocioException("O valor excede o limite monetário permitido.");
        }
    }

    private static BigDecimal dinheiro(BigDecimal valor) {
        return valor.setScale(2, RoundingMode.HALF_UP);
    }
}
