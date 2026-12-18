package br.com.leledacuca.api.cardapio.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.leledacuca.api.cardapio.dto.PromocaoRequest;
import br.com.leledacuca.api.cardapio.dto.PromocaoResponse;
import br.com.leledacuca.api.cardapio.entity.Promocao;
import br.com.leledacuca.api.cardapio.entity.Promocao.TipoPromocao;
import br.com.leledacuca.api.cardapio.mapper.PromocaoMapper;
import br.com.leledacuca.api.cardapio.repository.PromocaoRepository;
import br.com.leledacuca.api.config.AppProperties;
import br.com.leledacuca.api.marmita.entity.MarmitaDia;
import br.com.leledacuca.api.marmita.repository.MarmitaDiaRepository;
import br.com.leledacuca.api.shared.exception.ConflitoException;
import br.com.leledacuca.api.shared.exception.RecursoNaoEncontradoException;
import br.com.leledacuca.api.shared.exception.RegraNegocioException;
import br.com.leledacuca.api.shared.util.NormalizacaoUtil;

/**
 * Promoções. Regras: não pode haver duas promoções ativas do mesmo tipo com períodos sobrepostos (AT-04;
 * também garantido por restrição EXCLUDE no banco). Promoções não são excluídas: pedidos antigos as referenciam.
 */
@Service
public class PromocaoService {

    private final PromocaoRepository promocaoRepository;
    private final MarmitaDiaRepository marmitaDiaRepository;
    private final PromocaoMapper promocaoMapper;
    private final AppProperties propriedades;

    public PromocaoService(PromocaoRepository promocaoRepository,
            MarmitaDiaRepository marmitaDiaRepository, PromocaoMapper promocaoMapper,
            AppProperties propriedades) {
        this.promocaoRepository = promocaoRepository;
        this.marmitaDiaRepository = marmitaDiaRepository;
        this.promocaoMapper = promocaoMapper;
        this.propriedades = propriedades;
    }

    @Transactional(readOnly = true)
    public List<PromocaoResponse> listar() {
        LocalDate hoje = propriedades.hoje();
        return promocaoRepository.findAllByOrderByCriadoEmDesc().stream()
                .map(p -> promocaoMapper.paraResponse(p, hoje))
                .toList();
    }

    @Transactional(readOnly = true)
    public PromocaoResponse obter(Long id) {
        return promocaoMapper.paraResponse(carregar(id), propriedades.hoje());
    }

    @Transactional
    public PromocaoResponse criar(PromocaoRequest dados) {
        Promocao promocao = new Promocao();
        aplicar(promocao, dados);
        return promocaoMapper.paraResponse(promocaoRepository.save(promocao), propriedades.hoje());
    }

    /**
     * Alterar uma promoção não muda pedidos já feitos: cada item guarda o preço e o desconto aplicados.
     */
    @Transactional
    public PromocaoResponse atualizar(Long id, PromocaoRequest dados) {
        Promocao promocao = carregar(id);
        aplicar(promocao, dados);
        return promocaoMapper.paraResponse(promocaoRepository.save(promocao), propriedades.hoje());
    }

    @Transactional
    public PromocaoResponse alterarAtivo(Long id, boolean ativo) {
        Promocao promocao = carregar(id);
        if (ativo) {
            verificarSobreposicao(promocao.getTipoPromocao(), promocao.getDataInicio(), promocao.getDataFim(), id);
        }
        promocao.setAtivo(ativo);
        return promocaoMapper.paraResponse(promocaoRepository.save(promocao), propriedades.hoje());
    }

    /** Promoção Marmita do Dia vigente na data (no máximo uma, pela regra AT-04). */
    @Transactional(readOnly = true)
    public Optional<Promocao> marmitaVigente(LocalDate data) {
        // V016: quando existe cardápio diário publicado para a data, ele decide a promoção do dia
        Optional<MarmitaDia> diaria = marmitaDiaRepository.findByData(data)
                .filter(m -> m.getStatus() != MarmitaDia.Status.PREPARACAO && m.getPublicacao() != null);
        if (diaria.isPresent()) {
            MarmitaDia marmita = diaria.get();
            boolean promocaoAtiva = marmita.getPublicacao().path("promocaoAtiva").asBoolean(false);
            if (!promocaoAtiva || marmita.getPromocaoId() == null) {
                return Optional.empty();
            }
            return promocaoRepository.findById(marmita.getPromocaoId());
        }
        return promocaoRepository.buscarVigentes(TipoPromocao.MARMITA_QUANTIDADE, data).stream().findFirst();
    }

    @Transactional(readOnly = true)
    public Optional<PromocaoResponse> marmitaVigenteHoje() {
        LocalDate hoje = propriedades.hoje();
        // A linha gerada pela Marmita do Dia fica com ativo=false (não concorre com a promoção geral),
        // mas, se foi escolhida aqui, ela é a promoção vigente hoje.
        return marmitaVigente(hoje).map(p -> {
            PromocaoResponse r = promocaoMapper.paraResponse(p, hoje);
            return new PromocaoResponse(r.id(), r.nome(), r.descricao(), r.tipoPromocao(), r.quantidadeMinima(),
                    r.precoPromocional(), r.dataInicio(), r.dataFim(), r.ativo(), true);
        });
    }

    public Promocao carregar(Long id) {
        return promocaoRepository.findById(id).orElseThrow(() -> RecursoNaoEncontradoException.de("Promoção", id));
    }

    private void aplicar(Promocao promocao, PromocaoRequest dados) {
        if (dados.dataInicio() != null && dados.dataFim() != null && dados.dataFim().isBefore(dados.dataInicio())) {
            throw new RegraNegocioException("A data final deve ser igual ou posterior à data inicial.");
        }
        boolean ativo = dados.ativo() != null ? dados.ativo() : Boolean.TRUE.equals(promocao.getAtivo());
        if (ativo) {
            verificarSobreposicao(dados.tipoPromocao(), dados.dataInicio(), dados.dataFim(), promocao.getId());
        }
        promocao.setNome(NormalizacaoUtil.textoOuNulo(dados.nome()));
        promocao.setDescricao(NormalizacaoUtil.textoOuNulo(dados.descricao()));
        promocao.setTipoPromocao(dados.tipoPromocao());
        promocao.setQuantidadeMinima(dados.quantidadeMinima());
        promocao.setPrecoPromocional(NormalizacaoUtil.dinheiro(dados.precoPromocional()));
        promocao.setDataInicio(dados.dataInicio());
        promocao.setDataFim(dados.dataFim());
        promocao.setAtivo(ativo);
    }

    private void verificarSobreposicao(TipoPromocao tipo, LocalDate inicio, LocalDate fim, Long id) {
        if (promocaoRepository.existeSobreposicao(tipo, inicio, fim, id)) {
            throw new ConflitoException("Já existe outra promoção ativa deste tipo com período sobreposto.");
        }
    }
}
