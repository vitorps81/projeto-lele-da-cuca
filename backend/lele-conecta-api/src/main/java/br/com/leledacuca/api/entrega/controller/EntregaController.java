package br.com.leledacuca.api.entrega.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.entrega.dto.EntregaResponse;
import br.com.leledacuca.api.entrega.service.EntregaService;
import br.com.leledacuca.api.pedido.dto.PedidoResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/admin/entregas")
public class EntregaController {

    private final EntregaService entregaService;
    private final AppProperties propriedades;

    public EntregaController(EntregaService entregaService, AppProperties propriedades) {
        this.entregaService = entregaService;
        this.propriedades = propriedades;
    }

    @GetMapping
    public List<EntregaResponse.Painel> painel(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data) {
        return entregaService.painel(data != null ? data : propriedades.hoje());
    }

    @GetMapping("/pedido/{pedidoId}")
    public EntregaResponse obterPorPedido(@PathVariable Long pedidoId) {
        return entregaService.obterPorPedido(pedidoId);
    }

    @PostMapping("/pedido/{pedidoId}/saida")
    public PedidoResponse saida(@PathVariable Long pedidoId,
            @Valid @RequestBody(required = false) Observacao corpo) {
        return entregaService.registrarSaida(
                pedidoId, corpo == null ? null : corpo.observacao());
    }

    @PostMapping("/pedido/{pedidoId}/entregue")
    public PedidoResponse entregue(@PathVariable Long pedidoId,
            @Valid @RequestBody(required = false) Observacao corpo) {
        return entregaService.registrarEntregue(
                pedidoId, corpo == null ? null : corpo.observacao());
    }

    @PostMapping("/pedido/{pedidoId}/nao-realizada")
    public PedidoResponse naoRealizada(@PathVariable Long pedidoId,
            @Valid @RequestBody(required = false) Observacao corpo) {
        return entregaService.registrarNaoRealizada(
                pedidoId, corpo == null ? null : corpo.observacao());
    }

    @PostMapping("/pedido/{pedidoId}/nova-tentativa")
    public PedidoResponse novaTentativa(@PathVariable Long pedidoId,
            @Valid @RequestBody(required = false) Observacao corpo) {
        return entregaService.registrarNovaTentativa(
                pedidoId, corpo == null ? null : corpo.observacao());
    }

    public record Observacao(@Size(max = 500) String observacao) {
    }
}
