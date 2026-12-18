package br.com.leledacuca.api.pedido.event;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
public class PedidoSseController {

    private final PedidoSseService pedidoSseService;

    public PedidoSseController(PedidoSseService pedidoSseService) {
        this.pedidoSseService = pedidoSseService;
    }

    /** Fluxo SSE de pedidos para o Sistema da Loja (use EventSource com withCredentials: true). */
    @GetMapping(path = "/api/admin/pedidos/eventos", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter eventos() {
        return pedidoSseService.conectar();
    }
}
