package br.com.leledacuca.api.seguranca.repository;

import java.net.InetAddress;
import java.time.OffsetDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.leledacuca.api.seguranca.entity.EventoSeguranca;

public interface EventoSegurancaRepository extends JpaRepository<EventoSeguranca, Long> {

    long countByTipoEventoAndSucessoFalseAndEnderecoIpAndCriadoEmAfter(String tipoEvento, InetAddress enderecoIp,
            OffsetDateTime desde);

    long countByTipoEventoAndSucessoFalseAndUsuarioIdAndCriadoEmAfter(String tipoEvento, Long usuarioId,
            OffsetDateTime desde);

    long countByTipoEventoAndSucessoFalseAndClienteIdAndCriadoEmAfter(String tipoEvento, Long clienteId,
            OffsetDateTime desde);
}
