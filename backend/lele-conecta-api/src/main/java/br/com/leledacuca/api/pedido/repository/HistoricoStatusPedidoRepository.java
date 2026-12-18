package br.com.leledacuca.api.pedido.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.pedido.entity.HistoricoStatusPedido;

public interface HistoricoStatusPedidoRepository extends JpaRepository<HistoricoStatusPedido, Long> {

    List<HistoricoStatusPedido> findByPedidoIdOrderByCriadoEmAscIdAsc(Long pedidoId);
}
