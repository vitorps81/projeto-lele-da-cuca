package br.com.leledacuca.api.cliente.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cliente.entity.Endereco;

public interface EnderecoRepository extends JpaRepository<Endereco, Long> {

    List<Endereco> findByClienteIdAndAtivoTrueOrderByPrincipalDescIdAsc(Long clienteId);

    Optional<Endereco> findByIdAndClienteIdAndAtivoTrue(Long id, Long clienteId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Endereco e set e.principal = false where e.clienteId = :clienteId and e.principal = true")
    int desmarcarPrincipal(@Param("clienteId") Long clienteId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Endereco e set e.ativo = false, e.principal = false where e.clienteId = :clienteId")
    int desativarTodos(@Param("clienteId") Long clienteId);
}
