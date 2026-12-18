package br.com.leledacuca.api.administracao.dto;

import java.math.BigDecimal;

public record ConfiguracaoLojaResponse(
        String nomeFantasia,
        String razaoSocial,
        String cnpj,
        String descricao,
        String telefone,
        String whatsapp,
        String email,
        String cep,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        String logoUrl,
        String instagramUrl,
        String fusoHorario,
        boolean aceitaEntregas,
        boolean aceitaRetiradas,
        boolean aceitaConsumoLocal,
        BigDecimal pedidoMinimo,
        String mensagemLojaFechada,
        BigDecimal distanciaEntregaGratisKm,
        BigDecimal distanciaMaximaEntregaKm,
        int antecedenciaMinimaEntregaMinutos) {

    /** Dados públicos da loja para o Web Site App (sem razão social/CNPJ), com a situação atual. */
    public record Publica(
            String nome,
            String descricao,
            String telefone,
            String whatsapp,
            String email,
            String endereco,
            String cidade,
            String estado,
            String logoUrl,
            String instagramUrl,
            boolean aceitaEntregas,
            boolean aceitaRetiradas,
            BigDecimal pedidoMinimo,
            BigDecimal distanciaEntregaGratisKm,
            BigDecimal distanciaMaximaEntregaKm,
            int antecedenciaMinimaEntregaMinutos,
            boolean pedidosWebAtivos,
            HorarioFuncionamentoResponse.Situacao situacao) {
    }
}
