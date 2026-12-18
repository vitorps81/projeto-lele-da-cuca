package br.com.leledacuca.api.administracao.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record HorarioFuncionamentoResponse(
        Long id,
        int diaSemana,
        String periodo,
        LocalTime horaAbertura,
        LocalTime horaFechamento,
        LocalTime inicioPedidosWeb,
        LocalTime fimPedidosWeb,
        boolean ativo) {

    /** Janela efetiva de um período numa data (horário semanal ou exceção). */
    public record Janela(
            LocalDate data,
            String periodo,
            LocalTime horaAbertura,
            LocalTime horaFechamento,
            LocalTime inicioPedidosWeb,
            LocalTime fimPedidosWeb,
            boolean excecao) {

        public boolean aceitaWebEm(LocalTime hora) {
            return inicioPedidosWeb != null && fimPedidosWeb != null
                    && !hora.isBefore(inicioPedidosWeb) && hora.isBefore(fimPedidosWeb);
        }

        public boolean abertaEm(LocalTime hora) {
            return !hora.isBefore(horaAbertura) && hora.isBefore(horaFechamento);
        }
    }

    /** Situação da loja agora (usada pelo Web Site App e pelo dashboard). */
    public record Situacao(
            LocalDate data,
            boolean abertaAgora,
            String periodoAtual,
            boolean aceitandoPedidosWeb,
            String periodoPedidosWeb,
            String mensagem,
            List<Janela> janelasHoje) {
    }
}
