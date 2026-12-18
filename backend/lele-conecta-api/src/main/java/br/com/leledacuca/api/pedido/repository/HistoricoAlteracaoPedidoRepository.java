package br.com.leledacuca.api.pedido.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.pedido.entity.HistoricoAlteracaoPedido;

public interface HistoricoAlteracaoPedidoRepository extends JpaRepository<HistoricoAlteracaoPedido, Long> {

    List<HistoricoAlteracaoPedido> findByPedidoIdOrderByCriadoEmAscIdAsc(Long pedidoId);
}
