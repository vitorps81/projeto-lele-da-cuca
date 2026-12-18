
import {
  formatarMoeda,
  validarValoresMarmita,
  calcularValorMarmitas,
  obterMensagemPromocao
} from "../../services/marmitasService";

export default function MarmitaValores({
  marmita,
  onAlterar,
  somenteLeitura = false
}) {
  if (!marmita) return null;

  const validacao = validarValoresMarmita(marmita);

  const simulacao =
  validacao.valido && marmita.promocaoAtiva
    ? calcularValorMarmitas(
        Number(marmita.quantidadeMinimaPromocao),
        marmita
      )
    : null;

  const alterarCampo = (campo, valor) => {
    if (somenteLeitura) return;
    onAlterar({ [campo]: valor });
  };

  return (
    <section className="md-card">
      <div className="md-card-cabecalho">
        <h2>Valores e promoções</h2>
        <p>Gerencie os preços e as ofertas da marmita.</p>
      </div>

      <div className="md-campo">
        <label htmlFor="marmita-valor-normal">
          Valor normal da marmita (R$)
        </label>

        <input
          id="marmita-valor-normal"
          type="number"
          min="0.01"
          step="0.01"
          value={marmita.valorNormal}
          disabled={somenteLeitura}
          onChange={(evento) =>
            alterarCampo("valorNormal", evento.target.value)
          }
        />
      </div>

      <div className="md-separador" />

      <div className="md-promocao-controle">
        <div>
          <h3>Ativar promoção</h3>
          <p>Desconto especial por quantidade de marmitas.</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={Boolean(marmita.promocaoAtiva)}
          aria-label="Ativar promoção"
          className={`md-switch ${
            marmita.promocaoAtiva ? "ativo" : ""
          }`}
          disabled={somenteLeitura}
          onClick={() =>
            alterarCampo(
              "promocaoAtiva",
              !marmita.promocaoAtiva
            )
          }
        >
          <span />
        </button>
      </div>

      {marmita.promocaoAtiva && (
        <>
          <div className="md-form-grid">
            <div className="md-campo">
              <label htmlFor="marmita-quantidade-minima">
                Quantidade mínima
              </label>

              <input
                id="marmita-quantidade-minima"
                type="number"
                min="2"
                step="1"
                value={marmita.quantidadeMinimaPromocao}
                disabled={somenteLeitura}
                onChange={(evento) =>
                  alterarCampo(
                    "quantidadeMinimaPromocao",
                    evento.target.value
                  )
                }
              />
            </div>

            <div className="md-campo">
              <label htmlFor="marmita-valor-promocional">
                Valor promocional por unidade (R$)
              </label>

              <input
                id="marmita-valor-promocional"
                type="number"
                min="0.01"
                step="0.01"
                value={marmita.valorPromocional}
                disabled={somenteLeitura}
                onChange={(evento) =>
                  alterarCampo(
                    "valorPromocional",
                    evento.target.value
                  )
                }
              />
            </div>
          </div>

          {validacao.valido && (
            <div className="md-promocao-resumo">
              <span className="md-promocao-etiqueta">
                Promoção por quantidade
              </span>

              <strong>
                {obterMensagemPromocao(marmita)}
              </strong>

              <div className="md-promocao-calculo">
                <div>
                  <span>Sem promoção</span>
                  <del>
                    {formatarMoeda(simulacao.subtotal)}
                  </del>
                </div>

                <div>
                  <span>Com promoção</span>
                  <strong>
                    {formatarMoeda(simulacao.total)}
                  </strong>
                </div>

                <div>
                  <span>Economia</span>
                  <strong className="md-texto-verde">
                    {formatarMoeda(simulacao.desconto)}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {!validacao.valido && (
        <div className="md-erro" role="alert">
          {validacao.mensagem}
        </div>
      )}

      {validacao.valido && (
        <div className="md-preco-resumo">
          <span>Valor individual da marmita</span>
          <strong>
            {formatarMoeda(marmita.valorNormal)}
          </strong>

          {marmita.promocaoAtiva && (
            <small>
              {formatarMoeda(marmita.valorPromocional)} por
              unidade na compra de{" "}
              {marmita.quantidadeMinimaPromocao} ou mais.
            </small>
          )}
        </div>
      )}
    </section>
  );
}
