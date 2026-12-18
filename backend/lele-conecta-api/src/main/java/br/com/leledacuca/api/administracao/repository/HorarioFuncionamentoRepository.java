package br.com.leledacuca.api.administracao.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.administracao.entity.HorarioFuncionamento;
import br.com.leledacuca.api.shared.dominio.Periodo;

public interface HorarioFuncionamentoRepository extends JpaRepository<HorarioFuncionamento, Long> {

    List<HorarioFuncionamento> findAllByOrderByDiaSemanaAscHoraAberturaAsc();

    Optional<HorarioFuncionamento> findByDiaSemanaAndPeriodoAndAtivoTrue(Short diaSemana, Periodo periodo);

    boolean existsByDiaSemanaAndPeriodo(Short diaSemana, Periodo periodo);
}
