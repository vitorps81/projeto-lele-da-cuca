package br.com.leledacuca.api.administracao.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.administracao.entity.ExcecaoFuncionamento;
import br.com.leledacuca.api.shared.dominio.Periodo;

public interface ExcecaoFuncionamentoRepository extends JpaRepository<ExcecaoFuncionamento, Long> {

    List<ExcecaoFuncionamento> findByDataBetweenOrderByDataAscPeriodoAsc(LocalDate inicio, LocalDate fim);

    Optional<ExcecaoFuncionamento> findByDataAndPeriodoAndAtivoTrue(LocalDate data, Periodo periodo);

    Optional<ExcecaoFuncionamento> findByDataAndPeriodo(LocalDate data, Periodo periodo);
}
