package br.com.leledacuca.api.entrega.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.entrega.entity.ExcecaoHorarioEntrega;

public interface ExcecaoHorarioEntregaRepository extends JpaRepository<ExcecaoHorarioEntrega, Long> {

    Optional<ExcecaoHorarioEntrega> findByHorarioEntregaIdAndDataAndAtivoTrue(Long horarioEntregaId, LocalDate data);

    Optional<ExcecaoHorarioEntrega> findByHorarioEntregaIdAndData(Long horarioEntregaId, LocalDate data);

    List<ExcecaoHorarioEntrega> findByDataAndAtivoTrue(LocalDate data);

    List<ExcecaoHorarioEntrega> findByDataBetweenOrderByDataAsc(LocalDate inicio, LocalDate fim);
}
