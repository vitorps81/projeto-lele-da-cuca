package br.com.leledacuca.api.entrega.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.entrega.entity.TaxaEntrega;

public interface TaxaEntregaRepository extends JpaRepository<TaxaEntrega, Long> {

    List<TaxaEntrega> findAllByOrderByDistanciaMinimaKmAsc();

    /** Faixas ativas que contêm a distância (limite superior incluído). */
    @Query("""
            select t from TaxaEntrega t
            where t.ativo = true and t.distanciaMinimaKm < :distancia and t.distanciaMaximaKm >= :distancia
            order by t.distanciaMinimaKm asc
            """)
    List<TaxaEntrega> buscarFaixas(@Param("distancia") BigDecimal distancia);

    @Query("select max(t.distanciaMaximaKm) from TaxaEntrega t where t.ativo = true")
    BigDecimal maiorDistanciaMaximaAtiva();

    /** AT-11: sobreposição com outra faixa ativa (intervalos (min, max]). */
    @Query("""
            select (count(t) > 0) from TaxaEntrega t
            where t.ativo = true and (:id is null or t.id <> :id)
              and t.distanciaMinimaKm < :maxima and :minima < t.distanciaMaximaKm
            """)
    boolean existeSobreposicao(@Param("minima") BigDecimal minima, @Param("maxima") BigDecimal maxima,
            @Param("id") Long id);
}
