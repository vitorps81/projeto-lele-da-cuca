package br.com.leledacuca.api.financeiro.repository;

import java.time.LocalDate;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import br.com.leledacuca.api.financeiro.entity.Caixa;
import br.com.leledacuca.api.shared.dominio.Periodo;
import jakarta.persistence.LockModeType;

public interface CaixaRepository extends JpaRepository<Caixa, Long> {

    Optional<Caixa> findFirstByStatus(Caixa.Status status);

    /** Caixa aberto bloqueado: serializa movimentos e o fechamento. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Caixa c where c.status = br.com.leledacuca.api.financeiro.entity.Caixa.Status.ABERTO")
    Optional<Caixa> buscarAbertoComBloqueio();

    boolean existsByDataReferenciaAndPeriodo(LocalDate dataReferencia, Periodo periodo);

    Page<Caixa> findAllByOrderByDataReferenciaDescAbertoEmDesc(Pageable pageable);
}
