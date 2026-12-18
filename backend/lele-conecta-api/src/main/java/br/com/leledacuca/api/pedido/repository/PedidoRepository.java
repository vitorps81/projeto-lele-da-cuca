package br.com.leledacuca.api.pedido.repository;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.pedido.entity.Pedido;
import br.com.leledacuca.api.pedido.entity.Pedido.Status;
import jakarta.persistence.LockModeType;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    /** Próximo código comercial do canal (LOJ-000001, WEB-000001...). */
    @Query(value = "select fn_proximo_codigo_pedido(:canal)", nativeQuery = true)
    String proximoCodigo(@Param("canal") String canal);

    Optional<Pedido> findByChaveIdempotencia(UUID chaveIdempotencia);

    /** Pedidos completos de um período (itens, canal e faixa carregados), para as telas da loja. */
    @Query("""
            select distinct p from Pedido p join fetch p.canalVenda c left join fetch p.horarioEntrega
            left join fetch p.itens
            where p.criadoEm >= :inicio and p.criadoEm < :fim and (:canal = '' or c.codigo = :canal)
            order by p.criadoEm desc
            """)
    java.util.List<Pedido> listarDetalhados(@Param("inicio") OffsetDateTime inicio, @Param("fim") OffsetDateTime fim,
            @Param("canal") String canal);

        @Query(value = """
                select count(*)
                from pg_advisory_xact_lock(hashtextextended(cast(:chave as text), 0))
                """, nativeQuery = true)
        long bloquearChaveIdempotencia(@Param("chave") UUID chave);

    Optional<Pedido> findByTokenAcompanhamentoHash(String tokenAcompanhamentoHash);

    boolean existsByCanalVendaIdAndCodigoExterno(Long canalVendaId, String codigoExterno);

    /** Bloqueia o pedido para alterações concorrentes (status, itens, pagamentos). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pedido p where p.id = :id")
    Optional<Pedido> buscarComBloqueio(@Param("id") Long id);

    @Query(value = """
            select p from Pedido p join fetch p.canalVenda c left join fetch p.horarioEntrega h
            where (:canal = '' or c.codigo = :canal)
              and (:status is null or p.status = :status)
              and p.criadoEm >= :inicio and p.criadoEm < :fim
              and (:termo = '' or lower(p.codigo) like concat('%', :termo, '%')
                   or lower(p.nomeCliente) like concat('%', :termo, '%')
                   or lower(p.codigoExterno) like concat('%', :termo, '%'))
            """,
            countQuery = """
            select count(p) from Pedido p join p.canalVenda c
            where (:canal = '' or c.codigo = :canal)
              and (:status is null or p.status = :status)
              and p.criadoEm >= :inicio and p.criadoEm < :fim
              and (:termo = '' or lower(p.codigo) like concat('%', :termo, '%')
                   or lower(p.nomeCliente) like concat('%', :termo, '%')
                   or lower(p.codigoExterno) like concat('%', :termo, '%'))
            """)
    Page<Pedido> pesquisar(@Param("canal") String canal, @Param("status") Status status,
            @Param("inicio") OffsetDateTime inicio, @Param("fim") OffsetDateTime fim, @Param("termo") String termo,
            Pageable pageable);

    @Query(value = """
            select p from Pedido p join fetch p.canalVenda left join fetch p.horarioEntrega
            where p.clienteId = :clienteId
            """,
            countQuery = "select count(p) from Pedido p where p.clienteId = :clienteId")
    Page<Pedido> listarDoCliente(@Param("clienteId") Long clienteId, Pageable pageable);
}
