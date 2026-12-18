package br.com.leledacuca.api.cardapio.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cardapio.entity.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    @Query(value = "select fn_proximo_codigo_produto()", nativeQuery = true)
    String proximoCodigo();

    boolean existsByCodigo(String codigo);

    java.util.Optional<Produto> findByCodigo(String codigo);

    long countByCategoriaIdAndAtivoTrue(Long categoriaId);

    @Query(value = """
            select p from Produto p join fetch p.categoria c
            where (:categoriaId is null or c.id = :categoriaId)
              and (:ativo is null or p.ativo = :ativo)
              and (:disponivel is null or p.disponivel = :disponivel)
              and (:termo = '' or p.nomeBusca like concat('%', :termo, '%') or lower(p.codigo) like concat('%', :termo, '%'))
            """,
            countQuery = """
            select count(p) from Produto p join p.categoria c
            where (:categoriaId is null or c.id = :categoriaId)
              and (:ativo is null or p.ativo = :ativo)
              and (:disponivel is null or p.disponivel = :disponivel)
              and (:termo = '' or p.nomeBusca like concat('%', :termo, '%') or lower(p.codigo) like concat('%', :termo, '%'))
            """)
    Page<Produto> pesquisar(@Param("categoriaId") Long categoriaId, @Param("ativo") Boolean ativo,
            @Param("disponivel") Boolean disponivel, @Param("termo") String termo, Pageable pageable);

    /** Produtos visíveis no cardápio público (produto e categoria ativos). */
    @Query("""
            select p from Produto p join fetch p.categoria c
            where p.ativo = true and c.ativo = true
            order by c.ordemExibicao, c.nome, p.ordemExibicao, p.nome
            """)
    List<Produto> listarCardapio();

    @Query("select p from Produto p join fetch p.categoria where p.id in :ids")
    List<Produto> buscarPorIds(@Param("ids") Collection<Long> ids);
}
