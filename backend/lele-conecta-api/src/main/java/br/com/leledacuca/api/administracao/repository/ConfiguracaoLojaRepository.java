package br.com.leledacuca.api.administracao.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;

public interface ConfiguracaoLojaRepository extends JpaRepository<ConfiguracaoLoja, Long> {
}
