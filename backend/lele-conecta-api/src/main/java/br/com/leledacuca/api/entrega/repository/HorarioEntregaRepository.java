package br.com.leledacuca.api.entrega.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.entrega.entity.HorarioEntrega;
import jakarta.persistence.LockModeType;

public interface HorarioEntregaRepository extends JpaRepository<HorarioEntrega, Long> {

    List<HorarioEntrega> findAllByOrderByPeriodoAscHorarioAsc();

    boolean existsByCodigo(String codigo);

    /** Bloqueio transacional da faixa (SELECT ... FOR UPDATE): serializa reservas concorrentes. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select h from HorarioEntrega h where h.id = :id")
    Optional<HorarioEntrega> buscarComBloqueio(@Param("id") Long id);

    /** Vagas ocupadas por entregas próprias (LOJ + WEB) na faixa/data - view vw_ocupacao_faixas_entrega. */
    @Query(value = """
            select coalesce((select v.ocupadas from vw_ocupacao_faixas_entrega v
                             where v.horario_entrega_id = :horarioId and v.data_entrega = :data), 0)
            """, nativeQuery = true)
    long contarOcupadas(@Param("horarioId") Long horarioId, @Param("data") LocalDate data);

    /** [horario_entrega_id, ocupadas] de todas as faixas na data. */
    @Query(value = """
            select v.horario_entrega_id, v.ocupadas from vw_ocupacao_faixas_entrega v where v.data_entrega = :data
            """, nativeQuery = true)
    List<Object[]> ocupacaoDaData(@Param("data") LocalDate data);
}
