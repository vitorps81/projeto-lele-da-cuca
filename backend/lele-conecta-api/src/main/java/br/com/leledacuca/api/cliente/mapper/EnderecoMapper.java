package br.com.leledacuca.api.cliente.mapper;

import org.springframework.stereotype.Component;

import br.com.leledacuca.api.cliente.dto.EnderecoRequest;
import br.com.leledacuca.api.cliente.dto.EnderecoResponse;
import br.com.leledacuca.api.cliente.entity.Endereco;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

@Component
public class EnderecoMapper {

    public EnderecoResponse paraResponse(Endereco endereco) {
        return new EnderecoResponse(
                endereco.getId(),
                endereco.getIdentificacao(),
                endereco.getCep(),
                endereco.getLogradouro(),
                endereco.getNumero(),
                endereco.getComplemento(),
                endereco.getBairro(),
                endereco.getCidade(),
                endereco.getEstado(),
                endereco.getReferencia(),
                Boolean.TRUE.equals(endereco.getPrincipal()));
    }

    /** Copia os dados normalizados do request para a entidade (não altera cliente nem "principal"). */
    public void copiar(EnderecoRequest dados, Endereco endereco) {
        endereco.setIdentificacao(NormalizacaoUtil.textoOuNulo(dados.identificacao()));
        endereco.setCep(NormalizacaoUtil.somenteDigitos(dados.cep()));
        endereco.setLogradouro(NormalizacaoUtil.textoOuNulo(dados.logradouro()));
        endereco.setNumero(NormalizacaoUtil.textoOuNulo(dados.numero()));
        endereco.setComplemento(NormalizacaoUtil.textoOuNulo(dados.complemento()));
        endereco.setBairro(NormalizacaoUtil.textoOuNulo(dados.bairro()));
        endereco.setCidade(NormalizacaoUtil.textoOuNulo(dados.cidade()));
        endereco.setEstado(NormalizacaoUtil.uf(dados.estado()));
        endereco.setReferencia(NormalizacaoUtil.textoOuNulo(dados.referencia()));
    }
}
