package br.com.leledacuca.api.marmita.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.marmita.entity.MarmitaDia;
import jakarta.persistence.LockModeType;

public interface MarmitaDiaRepository extends JpaRepository<MarmitaDia, Long> {

    Optional<MarmitaDia> findByData(LocalDate data);

    boolean existsByData(LocalDate data);

    List<MarmitaDia> findByDataBetweenOrderByDataDesc(LocalDate inicio, LocalDate fim);

    /** Último cardápio antes da data (para herdar o valor normal). */
    Optional<MarmitaDia> findFirstByDataLessThanOrderByDataDesc(LocalDate data);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from MarmitaDia m where m.id = :id")
    Optional<MarmitaDia> buscarComBloqueio(@Param("id") Long id);
}
