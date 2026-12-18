package br.com.leledacuca.api.pedido.event;

import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * Notificações em tempo real para o Sistema da Loja via Server-Sent Events.
 * O evento só sai depois do commit (o pedido já está gravado). Após reconexão, o front-end
 * deve recarregar a lista pela API REST (os eventos não são reenviados).
 */
@Service
public class PedidoSseService {

    private static final Logger log = LoggerFactory.getLogger(PedidoSseService.class);
    private static final long TIMEOUT = Duration.ofMinutes(30).toMillis();

    private final List<SseEmitter> emissores = new CopyOnWriteArrayList<>();

    public SseEmitter conectar() {
        SseEmitter emissor = new SseEmitter(TIMEOUT);
        emissores.add(emissor);
        emissor.onCompletion(() -> emissores.remove(emissor));
        emissor.onTimeout(() -> {
            emissores.remove(emissor);
            emissor.complete();
        });
        emissor.onError(erro -> emissores.remove(emissor));
        try {
            emissor.send(SseEmitter.event().name("conectado").data("ok").reconnectTime(5000));
        } catch (IOException e) {
            emissores.remove(emissor);
        }
        return emissor;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void aoAlterarPedido(PedidoEvent evento) {
        for (SseEmitter emissor : emissores) {
            try {
                emissor.send(SseEmitter.event().name("pedido").id(evento.pedidoId() + "-" + evento.ocorridoEm())
                        .data(evento));
            } catch (IOException | IllegalStateException e) {
                emissores.remove(emissor);
                log.debug("Conexão SSE encerrada: {}", e.getMessage());
            }
        }
    }

    /** Mantém as conexões abertas através de proxies (comentário SSE a cada 25 s). */
    @Scheduled(fixedRate = 25_000)
    public void manterConexoes() {
        for (SseEmitter emissor : emissores) {
            try {
                emissor.send(SseEmitter.event().comment("ping"));
            } catch (IOException | IllegalStateException e) {
                emissores.remove(emissor);
            }
        }
    }
}
