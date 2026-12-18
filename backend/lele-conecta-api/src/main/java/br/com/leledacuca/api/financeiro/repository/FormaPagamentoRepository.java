package br.com.leledacuca.api.financeiro.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.financeiro.entity.FormaPagamento;

public interface FormaPagamentoRepository extends JpaRepository<FormaPagamento, Long> {

    List<FormaPagamento> findAllByOrderByOrdemExibicaoAscNomeAsc();

    Optional<FormaPagamento> findByCodigo(String codigo);
}
