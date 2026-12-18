package br.com.leledacuca.api.pedido.dto;

import java.math.BigDecimal;
import java.util.List;

import br.com.leledacuca.api.entrega.dto.EntregaRequest;
import br.com.leledacuca.api.pedido.entity.Pedido.Status;
import br.com.leledacuca.api.pedido.entity.Pedido.TipoAtendimento;
import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Criação de pedido (checkout do Web Site App ou registro pela loja).
 * O front-end NÃO define preços nem total: tudo é recalculado no servidor.
 *
 * - canal: usado só pela loja (LOJ, IFO, 99F). No Web Site App é sempre WEB.
 * - codigoExterno / precoUnitario dos itens: apenas para pedidos de plataforma (registro manual do iFood/99Food).
 * - desconto: desconto geral, apenas pela loja.
 */
public record PedidoRequest(
        @Size(max = 20) String canal,
        @Size(max = 100) String codigoExterno,
        Long clienteId,
        @Size(max = 150) String nomeCliente,
        @Size(max = 20) String telefoneCliente,
        @NotNull TipoAtendimento tipoAtendimento,
        @NotNull Periodo periodo,
        Long horarioEntregaId,
        @Valid EntregaRequest entrega,
        @NotEmpty @Size(max = 100) List<@Valid @NotNull Item> itens,
        @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal desconto,
        @Size(max = 1000) String observacoes,
        @Valid PagamentoNaEntrega pagamento) {

    /**
     * Forma de pagamento escolhida no site para pagar na entrega/retirada (opcional).
     * Gera um pagamento PENDENTE que a loja confirma ao receber. Pagamento online não existe ainda.
     */
    public record PagamentoNaEntrega(
            @NotBlank @Size(max = 30) String formaPagamento,
            @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal trocoPara) {
    }

    public record Item(
            @NotNull Long produtoId,
            @NotNull @Min(1) @Max(999) Integer quantidade,
            @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal precoUnitario,
            @Size(max = 500) String observacoes) {
    }

    public record AlterarStatus(
            @NotNull Status status,
            @Size(max = 500) String observacao,
            @Size(max = 500) String motivo) {
    }

    public record Cancelamento(@NotBlank @Size(max = 500) String motivo) {
    }

    /** Edição de itens antes de o pedido ficar pronto. */
    public record AlterarItens(
            @NotEmpty @Size(max = 100) List<@Valid @NotNull Item> itens,
            @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal desconto,
            @NotBlank @Size(max = 255) String motivo) {
    }

    /** Troca de faixa de entrega antes da saída (mesma data e período). */
    public record Reagendamento(
            @NotNull Long horarioEntregaId,
            @NotBlank @Size(max = 255) String motivo) {
    }

    /** Troca de endereço antes da saída, com revalidação de distância e taxa. */
    public record AlterarEndereco(
            @NotNull @Valid EntregaRequest entrega,
            @NotBlank @Size(max = 255) String motivo) {
    }
}
