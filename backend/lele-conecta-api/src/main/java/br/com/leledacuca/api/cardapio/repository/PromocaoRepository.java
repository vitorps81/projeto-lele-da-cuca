package br.com.leledacuca.api.cardapio.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cardapio.entity.Promocao;
import br.com.leledacuca.api.cardapio.entity.Promocao.TipoPromocao;

public interface PromocaoRepository extends JpaRepository<Promocao, Long> {

    List<Promocao> findAllByOrderByCriadoEmDesc();

    @Query("""
            select p from Promocao p
            where p.ativo = true and p.tipoPromocao = :tipo
              and (p.dataInicio is null or p.dataInicio <= :data)
              and (p.dataFim is null or p.dataFim >= :data)
            order by p.id desc
            """)
    List<Promocao> buscarVigentes(@Param("tipo") TipoPromocao tipo, @Param("data") LocalDate data);

    /** AT-04: outra promoção ativa do mesmo tipo com período sobreposto. */
    @Query("""
            select (count(p) > 0) from Promocao p
            where p.ativo = true and p.tipoPromocao = :tipo and (:id is null or p.id <> :id)
              and (p.dataFim is null or :inicio is null or p.dataFim >= :inicio)
              and (p.dataInicio is null or :fim is null or p.dataInicio <= :fim)
            """)
    boolean existeSobreposicao(@Param("tipo") TipoPromocao tipo, @Param("inicio") LocalDate inicio,
            @Param("fim") LocalDate fim, @Param("id") Long id);
}
