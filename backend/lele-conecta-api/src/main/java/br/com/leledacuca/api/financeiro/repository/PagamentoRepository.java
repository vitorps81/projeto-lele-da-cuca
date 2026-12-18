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

import br.com.leledacuca.api.financeiro.entity.Pagamento;
import br.com.leledacuca.api.financeiro.entity.Pagamento.Status;
import jakarta.persistence.LockModeType;

public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {

    Optional<Pagamento> findByChaveIdempotencia(UUID chaveIdempotencia);

    @Query("select p from Pagamento p join fetch p.formaPagamento where p.pedidoId in :ids order by p.criadoEm, p.id")
    List<Pagamento> listarDosPedidos(@Param("ids") Collection<Long> ids);

    @Query(value = """
            select count(*)
            from pg_advisory_xact_lock(hashtextextended(cast(:chave as text), 1))
            """, nativeQuery = true)
    long bloquearChaveIdempotencia(@Param("chave") UUID chave);

    @Query("select p.pedidoId from Pagamento p where p.id = :id")
    Optional<Long> buscarPedidoId(@Param("id") Long id);

    @Query("select p from Pagamento p join fetch p.formaPagamento where p.pedidoId = :pedidoId order by p.criadoEm, p.id")
    List<Pagamento> listarDoPedido(@Param("pedidoId") Long pedidoId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pagamento p join fetch p.formaPagamento where p.id = :id")
    Optional<Pagamento> buscarComBloqueio(@Param("id") Long id);

    @Query("select coalesce(sum(p.valor), 0) from Pagamento p where p.pedidoId = :pedidoId and p.status in :status")
    BigDecimal somarPorPedido(@Param("pedidoId") Long pedidoId, @Param("status") Collection<Status> status);
}
