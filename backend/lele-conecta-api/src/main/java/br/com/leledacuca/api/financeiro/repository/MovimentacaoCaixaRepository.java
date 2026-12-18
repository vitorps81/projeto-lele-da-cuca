package br.com.leledacuca.api.financeiro.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import br.com.leledacuca.api.financeiro.entity.MovimentacaoCaixa;
import br.com.leledacuca.api.financeiro.entity.MovimentacaoCaixa.Tipo;

public interface MovimentacaoCaixaRepository extends JpaRepository<MovimentacaoCaixa, Long> {

    List<MovimentacaoCaixa> findByCaixaIdOrderByCriadoEmAscIdAsc(Long caixaId);

    @Query("select coalesce(sum(m.valor), 0) from MovimentacaoCaixa m where m.caixaId = :caixaId and m.tipoMovimentacao = :tipo")
    BigDecimal somar(@Param("caixaId") Long caixaId, @Param("tipo") Tipo tipo);
}
