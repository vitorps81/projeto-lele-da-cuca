package br.com.leledacuca.api.financeiro.repository;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.financeiro.entity.EstornoPagamento;
import br.com.leledacuca.api.financeiro.entity.EstornoPagamento.Status;
import jakarta.persistence.LockModeType;

public interface EstornoPagamentoRepository extends JpaRepository<EstornoPagamento, Long> {

    Optional<EstornoPagamento> findByChaveIdempotencia(UUID chaveIdempotencia);

    /** [pedidoId, total estornado confirmado] dos pedidos informados. */
    @Query("""
            select p.pedidoId, coalesce(sum(e.valor), 0) from EstornoPagamento e, Pagamento p
            where p.id = e.pagamentoId and p.pedidoId in :ids
              and e.status = br.com.leledacuca.api.financeiro.entity.EstornoPagamento.Status.CONFIRMADO
            group by p.pedidoId
            """)
    List<Object[]> somarConfirmadosPorPedidos(@Param("ids") Collection<Long> ids);

    @Query(value = """
            select count(*)
            from pg_advisory_xact_lock(hashtextextended(cast(:chave as text), 2))
            """, nativeQuery = true)
    long bloquearChaveIdempotencia(@Param("chave") UUID chave);

    @Query("select e.pagamentoId from EstornoPagamento e where e.id = :id")
    Optional<Long> buscarPagamentoId(@Param("id") Long id);

    List<EstornoPagamento> findByPagamentoIdOrderBySolicitadoEmAscIdAsc(Long pagamentoId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from EstornoPagamento e where e.id = :id")
    Optional<EstornoPagamento> buscarComBloqueio(@Param("id") Long id);

    @Query("select coalesce(sum(e.valor), 0) from EstornoPagamento e where e.pagamentoId = :pagamentoId and e.status in :status")
    BigDecimal somarPorPagamento(@Param("pagamentoId") Long pagamentoId, @Param("status") Collection<Status> status);

    @Query("""
            select coalesce(sum(e.valor), 0) from EstornoPagamento e, Pagamento p
            where p.id = e.pagamentoId and p.pedidoId = :pedidoId and e.status in :status
            """)
    BigDecimal somarPorPedido(@Param("pedidoId") Long pedidoId, @Param("status") Collection<Status> status);
}
