package br.com.leledacuca.api.administracao.mapper;

import java.util.StringJoiner;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaRequest;
import br.com.leledacuca.api.administracao.dto.ConfiguracaoLojaResponse;
import br.com.leledacuca.api.administracao.dto.HorarioFuncionamentoResponse;
import br.com.leledacuca.api.administracao.entity.ConfiguracaoLoja;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

@Component
public class ConfiguracaoLojaMapper {

    public ConfiguracaoLojaResponse paraResponse(ConfiguracaoLoja c) {
        return new ConfiguracaoLojaResponse(c.getNomeFantasia(), c.getRazaoSocial(), c.getCnpj(), c.getDescricao(),
                c.getTelefone(), c.getWhatsapp(), c.getEmail(), c.getCep(), c.getLogradouro(), c.getNumero(),
                c.getComplemento(), c.getBairro(), c.getCidade(), c.getEstado(), c.getLogoUrl(), c.getInstagramUrl(),
                c.getFusoHorario(), Boolean.TRUE.equals(c.getAceitaEntregas()),
                Boolean.TRUE.equals(c.getAceitaRetiradas()), Boolean.TRUE.equals(c.getAceitaConsumoLocal()),
                c.getPedidoMinimo(), c.getMensagemLojaFechada(), c.getDistanciaEntregaGratisKm(),
                c.getDistanciaMaximaEntregaKm(), c.getAntecedenciaMinimaEntregaMinutos());
    }

    public ConfiguracaoLojaResponse.Publica paraPublica(ConfiguracaoLoja c, boolean pedidosWebAtivos,
            HorarioFuncionamentoResponse.Situacao situacao) {
        return new ConfiguracaoLojaResponse.Publica(c.getNomeFantasia(), c.getDescricao(), c.getTelefone(),
                c.getWhatsapp(), c.getEmail(), enderecoResumido(c), c.getCidade(), c.getEstado(), c.getLogoUrl(),
                c.getInstagramUrl(),
                Boolean.TRUE.equals(c.getAceitaEntregas()), Boolean.TRUE.equals(c.getAceitaRetiradas()),
                c.getPedidoMinimo(), c.getDistanciaEntregaGratisKm(), c.getDistanciaMaximaEntregaKm(),
                c.getAntecedenciaMinimaEntregaMinutos(), pedidosWebAtivos, situacao);
    }

    /** Copia os campos editáveis (normalizados). id e fuso horário não mudam por aqui. */
    public void copiar(ConfiguracaoLojaRequest d, ConfiguracaoLoja c) {
        c.setNomeFantasia(NormalizacaoUtil.textoOuNulo(d.nomeFantasia()));
        c.setRazaoSocial(NormalizacaoUtil.textoOuNulo(d.razaoSocial()));
        c.setCnpj(NormalizacaoUtil.somenteDigitos(d.cnpj()));
        c.setDescricao(NormalizacaoUtil.textoOuNulo(d.descricao()));
        c.setTelefone(NormalizacaoUtil.somenteDigitos(d.telefone()));
        c.setWhatsapp(NormalizacaoUtil.somenteDigitos(d.whatsapp()));
        c.setEmail(NormalizacaoUtil.email(d.email()));
        c.setCep(NormalizacaoUtil.somenteDigitos(d.cep()));
        c.setLogradouro(NormalizacaoUtil.textoOuNulo(d.logradouro()));
        c.setNumero(NormalizacaoUtil.textoOuNulo(d.numero()));
        c.setComplemento(NormalizacaoUtil.textoOuNulo(d.complemento()));
        c.setBairro(NormalizacaoUtil.textoOuNulo(d.bairro()));
        c.setCidade(NormalizacaoUtil.textoOuNulo(d.cidade()));
        c.setEstado(NormalizacaoUtil.uf(d.estado()));
        c.setLogoUrl(NormalizacaoUtil.textoOuNulo(d.logoUrl()));
        c.setInstagramUrl(NormalizacaoUtil.textoOuNulo(d.instagramUrl()));
        c.setAceitaEntregas(d.aceitaEntregas());
        c.setAceitaRetiradas(d.aceitaRetiradas());
        c.setAceitaConsumoLocal(d.aceitaConsumoLocal());
        c.setPedidoMinimo(NormalizacaoUtil.dinheiro(d.pedidoMinimo()));
        c.setMensagemLojaFechada(NormalizacaoUtil.textoOuNulo(d.mensagemLojaFechada()));
        c.setDistanciaEntregaGratisKm(NormalizacaoUtil.distancia(d.distanciaEntregaGratisKm()));
        c.setDistanciaMaximaEntregaKm(NormalizacaoUtil.distancia(d.distanciaMaximaEntregaKm()));
        c.setAntecedenciaMinimaEntregaMinutos(d.antecedenciaMinimaEntregaMinutos());
    }

    private static String enderecoResumido(ConfiguracaoLoja c) {
        if (c.getLogradouro() == null) {
            return null;
        }
        StringJoiner j = new StringJoiner(", ");
        j.add(c.getLogradouro() + (c.getNumero() != null ? " " + c.getNumero() : ""));
        if (c.getBairro() != null) {
            j.add(c.getBairro());
        }
        if (c.getCidade() != null) {
            j.add(c.getCidade() + (c.getEstado() != null ? "/" + c.getEstado() : ""));
        }
        return j.toString();
    }
}
