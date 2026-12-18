package br.com.leledacuca.api.pedido.event;

import java.time.OffsetDateTime;

/**
 * Evento publicado quando um pedido é criado ou alterado.
 * Só é enviado aos navegadores (SSE) depois do commit da transação.
 */
public record PedidoEvent(
        Long pedidoId,
        String codigo,
        String canal,
        String status,
        Tipo tipo,
        OffsetDateTime ocorridoEm) {

    public enum Tipo {
        CRIADO,
        STATUS_ALTERADO,
        ALTERADO,
        PAGAMENTO
    }
}
