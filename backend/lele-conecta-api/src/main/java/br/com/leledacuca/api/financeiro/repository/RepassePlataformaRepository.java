package br.com.leledacuca.api.financeiro.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.financeiro.entity.RepassePlataforma;

public interface RepassePlataformaRepository extends JpaRepository<RepassePlataforma, Long> {

    @Query("""
            select r from RepassePlataforma r join fetch r.canalVenda c
            where (:canal = '' or c.codigo = :canal)
              and r.periodoFim >= :inicio and r.periodoInicio <= :fim
            order by r.periodoInicio desc, r.id desc
            """)
    List<RepassePlataforma> pesquisar(@Param("canal") String canal, @Param("inicio") LocalDate inicio,
            @Param("fim") LocalDate fim);
}
