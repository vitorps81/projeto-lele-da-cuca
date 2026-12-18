import { useState } from "react";

import { configuracoesMarmita } from "../../data/marmitas";

import {
  formatarMoeda,
  validarValoresMarmita,
  calcularValorMarmitas,
  obterAlimentosDisponiveis,
  possuiAlteracoesNaoPublicadas,
} from "../../services/marmitasService";

/* Formatação da data */
const formatarDataCompleta = (data) => {
  if (!data) return "Data não definida";

  const texto = new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/* Formatação dos horários */
const formatarHorario = (horario) => {
  if (!horario) return "Não definido";

  const [hora, minutos] = horario.split(":");

  return minutos === "00" ? `${hora}h` : `${hora}h${minutos}`;
};

/* Ícones */
function Icone({ tipo }) {
  const caminhos = {
    marmita: (
      <>
        <path d="M3 12h18" />
        <path d="M5 12a7 7 0 0 1 14 0" />
        <path d="M12 5V3" />
        <path d="M3 16h18" />
        <path d="M6 16l2 4h8l2-4" />
      </>
    ),
    promocao: (
      <>
        <path d="M20 13l-7 7-10-10V3h7z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    aviso: (
      <>
        <path d="M3 9v6h5l12 5V4L8 9z" />
        <path d="M8 15l2 6h3l-2-5" />
      </>
    ),
    horario: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    check: <path d="M5 12l4 4L19 6" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 7h.01" />
      </>
    ),
    olho: (
      <>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {caminhos[tipo]}
    </svg>
  );
}

export default function MarmitaPrevia({ marmita, onVoltar }) {
  const [modo, setModo] = useState("atual");

  if (!marmita) return null;

  const possuiPublicacao = Boolean(marmita.publicacao);

  const visualizandoPublicacao = modo === "publicado" && possuiPublicacao;

  const dados = visualizandoPublicacao ? marmita.publicacao : marmita;

  const alteracoesPendentes = possuiAlteracoesNaoPublicadas(marmita);

  const alimentos = obterAlimentosDisponiveis(dados);

  const validacao = validarValoresMarmita(dados);

  const promocaoVisivel = validacao.valido && dados.promocaoAtiva;

  const simulacao = promocaoVisivel
    ? calcularValorMarmitas(Number(dados.quantidadeMinimaPromocao), dados)
    : null;

  const aviso = String(dados.observacoes ?? "").trim();

  const horarioInicio = formatarHorario(configuracoesMarmita.horarioInicio);

  const horarioFim = formatarHorario(configuracoesMarmita.horarioFim);

  return (
    <div className="md-previa-area">
      {/* Controle da visualização */}
      <section className="md-card">
        <div className="md-previa-controle">
          <div className="md-card-cabecalho">
            <h2>Pré-visualização do cardápio</h2>
            <p>Confira como as informações serão apresentadas aos clientes.</p>
          </div>

          <button
            type="button"
            className="md-botao md-botao-secundario"
            onClick={onVoltar}
          >
            Voltar ao gerenciamento
          </button>
        </div>

        <div className="md-previa-modos">
          <button
            type="button"
            className={`md-previa-modo ${
              !visualizandoPublicacao ? "ativo" : ""
            }`}
            aria-pressed={!visualizandoPublicacao}
            onClick={() => setModo("atual")}
          >
            Alterações atuais
          </button>

          <button
            type="button"
            className={`md-previa-modo ${
              visualizandoPublicacao ? "ativo" : ""
            }`}
            aria-pressed={visualizandoPublicacao}
            disabled={!possuiPublicacao}
            onClick={() => setModo("publicado")}
          >
            Versão publicada
          </button>
        </div>

        <div className="md-previa-informacao">
          <Icone tipo="info" />

          <div>
            <strong>
              {visualizandoPublicacao
                ? "Versão publicada"
                : "Informações atuais"}
            </strong>

            <p>
              {visualizandoPublicacao
                ? "Esta é a última versão publicada do cardápio."
                : "Esta visualização acompanha as informações atuais do gerenciamento."}
            </p>

            {!possuiPublicacao && (
              <small>
                Este cardápio não possui uma versão publicada registrada.
              </small>
            )}

            {alteracoesPendentes && (
              <small>
                Existem alterações aguardando atualização da publicação.
              </small>
            )}

            {marmita.status === "encerrado" && (
              <small>
                Cardápio encerrado. Disponível somente para consulta.
              </small>
            )}
          </div>
        </div>
      </section>

      {/* Cardápio */}
      <article className="md-previa-cardapio">
        <header className="md-previa-cabecalho">
          <div className="md-previa-marca">
            <Icone tipo="marmita" />
          </div>

          <span className="md-previa-empresa">Lelé da Cuca</span>

          <h2>Marmita do Dia</h2>

          <p>{formatarDataCompleta(dados.data)}</p>
        </header>

        <div className="md-previa-conteudo">
          {/* Valor individual */}
          <section className="md-previa-valor">
            <span>Valor individual da marmita</span>

            <strong>
              {validacao.valido
                ? formatarMoeda(dados.valorNormal)
                : "Preço a definir"}
            </strong>

            {validacao.valido && <small>Por unidade</small>}
          </section>

          {!validacao.valido && (
            <div className="md-erro">{validacao.mensagem}</div>
          )}

          {/* Promoção */}
          {promocaoVisivel && (
            <section className="md-previa-promocao">
              <div className="md-previa-promocao-icone">
                <Icone tipo="promocao" />
              </div>

              <span className="md-previa-promocao-titulo">Promoção do dia</span>

              <p>
                Na compra de {dados.quantidadeMinimaPromocao} ou mais marmitas
              </p>

              <strong>{formatarMoeda(dados.valorPromocional)}</strong>

              <span>cada unidade</span>

              <div className="md-previa-promocao-exemplo">
                <strong>
                  {dados.quantidadeMinimaPromocao} marmitas por apenas{" "}
                  {formatarMoeda(simulacao.total)}
                </strong>

                <small>Economize {formatarMoeda(simulacao.desconto)}</small>
              </div>
            </section>
          )}

          {/* Alimentos disponíveis */}
          <section className="md-previa-alimentos">
            <div className="md-previa-titulo-secao">
              <Icone tipo="marmita" />
              <h3>Cardápio de hoje</h3>
            </div>

            {alimentos.length > 0 ? (
              <ol className="md-previa-alimentos-lista">
                {alimentos.map((alimento, indice) => (
                  <li key={alimento.id}>
                    <span className="md-previa-numero">
                      {String(indice + 1).padStart(2, "0")}
                    </span>

                    <strong>{alimento.nome}</strong>

                    <span className="md-previa-check">
                      <Icone tipo="check" />
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="md-previa-vazio">
                Nenhum alimento disponível no momento.
              </div>
            )}
          </section>

          {/* Avisos */}
          {aviso && (
            <section className="md-previa-aviso">
              <div className="md-previa-titulo-secao">
                <Icone tipo="aviso" />
                <h3>Avisos aos clientes</h3>
              </div>

              <p>{aviso}</p>
            </section>
          )}

          {/* Horário */}
          <div className="md-previa-horario">
            <Icone tipo="horario" />

            <span>
              Almoço das {horarioInicio} às {horarioFim}
            </span>
          </div>
        </div>

        <footer className="md-previa-footer">Feito com carinho 🍴</footer>
      </article>

      <p className="md-previa-legenda">
        <Icone tipo="olho" />
        Demonstração da apresentação do cardápio ao cliente.
      </p>
    </div>
  );
}
