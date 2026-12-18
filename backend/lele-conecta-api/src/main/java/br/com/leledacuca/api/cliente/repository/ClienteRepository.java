package br.com.leledacuca.api.cliente.repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cliente.entity.Cliente;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    @Query("select c from Cliente c where c.email is not null and lower(c.email) = lower(:email)")
    Optional<Cliente> buscarPorEmail(@Param("email") String email);

    @Query("select (count(c) > 0) from Cliente c where c.email is not null and lower(c.email) = lower(:email) and c.id <> :id")
    boolean existeEmailEmOutroCliente(@Param("email") String email, @Param("id") Long id);

    Optional<Cliente> findFirstByTelefoneAndAtivoTrue(String telefone);

    /** Busca por nome normalizado (índice trigram) ou parte do telefone. Use "" para não filtrar. */
    @Query("""
            select c from Cliente c
            where (:somenteAtivos = false or c.ativo = true)
              and (:termo = '' or c.nomeBusca like concat('%', :termo, '%')
                   or (:digitos <> '' and c.telefone like concat('%', :digitos, '%')))
            """)
    Page<Cliente> pesquisar(@Param("termo") String termo, @Param("digitos") String digitos,
            @Param("somenteAtivos") boolean somenteAtivos, Pageable pageable);
}
