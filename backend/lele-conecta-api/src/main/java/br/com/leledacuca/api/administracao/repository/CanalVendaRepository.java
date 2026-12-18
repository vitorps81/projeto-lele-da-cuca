package br.com.leledacuca.api.administracao.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.administracao.entity.CanalVenda;

public interface CanalVendaRepository extends JpaRepository<CanalVenda, Long> {

    Optional<CanalVenda> findByCodigo(String codigo);

    List<CanalVenda> findAllByOrderByOrdemExibicaoAscNomeAsc();
}
