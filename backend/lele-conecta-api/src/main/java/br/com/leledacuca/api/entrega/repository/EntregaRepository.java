package br.com.leledacuca.api.entrega.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.entrega.entity.Entrega;

public interface EntregaRepository extends JpaRepository<Entrega, Long> {

    Optional<Entrega> findByPedidoId(Long pedidoId);

    List<Entrega> findByPedidoIdIn(java.util.Collection<Long> pedidoIds);

    /**
     * Entregas com o pedido correspondente: [Entrega, Pedido].
     * Todo pedido de entrega (próprio ou de plataforma) tem data_entrega preenchida.
     */
    @Query("""
            select e, p from Entrega e, br.com.leledacuca.api.pedido.entity.Pedido p
            where p.id = e.pedidoId
              and p.dataEntrega = :data
            order by p.criadoEm
            """)
    List<Object[]> listarComPedido(@Param("data") LocalDate data);
}
