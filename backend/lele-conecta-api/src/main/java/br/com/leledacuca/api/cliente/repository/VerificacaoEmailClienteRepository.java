package br.com.leledacuca.api.cliente.repository;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cliente.entity.VerificacaoEmailCliente;

public interface VerificacaoEmailClienteRepository extends JpaRepository<VerificacaoEmailCliente, Long> {

    @Query("""
            select r from VerificacaoEmailCliente r
            where r.clienteId = :clienteId and r.utilizadoEm is null and r.revogadoEm is null
            """)
    Optional<VerificacaoEmailCliente> buscarAtivo(@Param("clienteId") Long clienteId);

    /** AJ02 - revoga códigos anteriores ainda ativos. */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update VerificacaoEmailCliente r set r.revogadoEm = :agora
            where r.clienteId = :clienteId and r.utilizadoEm is null and r.revogadoEm is null
            """)
    int revogarAtivos(@Param("clienteId") Long clienteId, @Param("agora") OffsetDateTime agora);
}
