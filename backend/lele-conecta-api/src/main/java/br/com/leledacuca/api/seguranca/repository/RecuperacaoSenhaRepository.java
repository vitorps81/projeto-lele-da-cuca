package br.com.leledacuca.api.seguranca.repository;

import java.time.OffsetDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.seguranca.entity.RecuperacaoSenha;

public interface RecuperacaoSenhaRepository extends JpaRepository<RecuperacaoSenha, Long> {

    @Query("""
            select r from RecuperacaoSenha r
            where r.usuarioId = :usuarioId and r.utilizadoEm is null and r.revogadoEm is null
            """)
    Optional<RecuperacaoSenha> buscarAtivo(@Param("usuarioId") Long usuarioId);

    /** AJ02 - revoga códigos anteriores ainda ativos. */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update RecuperacaoSenha r set r.revogadoEm = :agora
            where r.usuarioId = :usuarioId and r.utilizadoEm is null and r.revogadoEm is null
            """)
    int revogarAtivos(@Param("usuarioId") Long usuarioId, @Param("agora") OffsetDateTime agora);
}
