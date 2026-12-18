package br.com.leledacuca.api.cardapio.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.cardapio.entity.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    List<Categoria> findAllByOrderByOrdemExibicaoAscNomeAsc();

    List<Categoria> findByAtivoTrueOrderByOrdemExibicaoAscNomeAsc();

    @Query("select (count(c) > 0) from Categoria c where lower(c.nome) = lower(:nome) and (:id is null or c.id <> :id)")
    boolean existeNome(@Param("nome") String nome, @Param("id") Long id);
}
